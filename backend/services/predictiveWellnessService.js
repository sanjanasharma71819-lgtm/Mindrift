const { GoogleGenerativeAI } = require('@google/generative-ai');
const Mood = require('../models/Mood');
const Chat = require('../models/chatModel');
const DailyCheckIn = require('../models/DailyCheckIn');
const WellnessInsights = require('../models/WellnessInsights');
const UserProgress = require('../models/UserProgress');
const Notification = require('../models/Notification');
const PredictionHistory = require('../models/PredictionHistory');
const { createNotification } = require('./notificationService');
const { truncate, safePrompt, warnIfPromptTooLarge } = require('./promptSafety');
const dotenv = require('dotenv');

dotenv.config();

const MAX_PREDICTIVE_MOODS = 10;
const MAX_PREDICTIVE_CHATS = 8;
const MAX_PREDICTIVE_CHECKINS = 7;
const MAX_PREDICTIVE_NOTIFICATIONS = 3;

const fetchWithRetry = async (model, promptData, retries = 2, delayMs = 1000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await model.generateContent(promptData);
      return result;
    } catch (error) {
      if (error.message.includes('503') && attempt < retries) {
        console.warn(`⚠️ Predictive API busy (503). Retrying attempt ${attempt} of ${retries} in ${delayMs}ms...`);
        await new Promise(res => setTimeout(res, delayMs));
      } else {
        throw error;
      }
    }
  }
};

const buildPredictivePrompt = (userId, moods, chats, checkIns, wellnessInsights, userProgress, notifications) => {
  const contextBlock = [];

  // Mood history summary (SAFE LIMITS)
  if (moods.length > 0) {
    const moodCounts = {};
    moods.slice(0, MAX_PREDICTIVE_MOODS).forEach(m => {
      moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1;
    });
    contextBlock.push(`Mood summary: ${JSON.stringify(moodCounts)}`);
    contextBlock.push(`Recent: ${moods.slice(0, 5).map(m => m.mood).join(', ')}`);
  }

  // Wellness score trend
  if (wellnessInsights && wellnessInsights.analysisHistory && wellnessInsights.analysisHistory.length > 0) {
    const recentScores = wellnessInsights.analysisHistory.slice(-3).map(h => h.wellnessScore);
    contextBlock.push(`Wellness trend: ${recentScores.join(' → ')}`);
  }

  // Chat sentiment (TRUNCATED)
  if (chats.length > 0) {
    const emotions = chats.slice(0, MAX_PREDICTIVE_CHATS).map(c => c.emotion).filter(e => e && e !== 'Neutral');
    contextBlock.push(`Chat emotions: ${emotions.join(', ') || 'Mostly neutral'}`);
  }

  // Check-in patterns
  if (checkIns.length > 0) {
    const avgSleep = checkIns.reduce((sum, c) => sum + (c.sleepHours || 0), 0) / checkIns.length;
    const avgEnergy = checkIns.reduce((sum, c) => sum + (c.energyLevel || 0), 0) / checkIns.length;
    contextBlock.push(`Sleep: ${avgSleep.toFixed(1)}h, Energy: ${avgEnergy.toFixed(1)}/10`);
  }

  // User progress (MINIMAL)
  if (userProgress) {
    contextBlock.push(`Level ${userProgress.currentLevel}, ${userProgress.dailyStreak}d streak`);
  }

  // Recent notifications (MINIMAL)
  if (notifications && notifications.length > 0) {
    const recentNotifs = notifications.slice(0, 3).map(n => n.title);
    contextBlock.push(`Notifications: ${recentNotifs.join(', ')}`);
  }

  const prompt = `
You are the MINDRIFT AI Predictive Wellness Engine. Analyze wellness data and generate supportive insights.

IMPORTANT: Not a medical tool. Use supportive language. Never diagnose.

USER DATA:
${contextBlock.join('\n')}

Respond ONLY with JSON:
{
  "overallTrend": "improving" | "stable" | "declining",
  "stressTrend": "increasing" | "decreasing" | "stable",
  "burnoutRisk": "low" | "medium" | "high",
  "motivation": "high" | "medium" | "low",
  "confidence": 0-100,
  "wellnessPrediction": "1-2 sentence summary",
  "recommendedActions": ["action 1", "action 2", "action 3"]
}
`;

  return safePrompt(prompt);
};

const runFallbackPrediction = (moods, checkIns, userProgress) => {
  let overallTrend = 'stable';
  let stressTrend = 'stable';
  let burnoutRisk = 'low';
  let motivation = 'medium';
  let confidence = 50;

  // Analyze mood trend
  if (moods.length >= 5) {
    const recent = moods.slice(0, 5);
    const older = moods.slice(5, 10);
    
    const positiveMoods = ['Happy', 'Calm', 'Excited', 'Grateful'];
    const negativeMoods = ['Sad', 'Lonely', 'Anxious', 'Stressed', 'Angry'];
    
    const recentPositive = recent.filter(m => (typeof m.mood === 'number' ? m.mood >= 7 : positiveMoods.includes(m.mood))).length / recent.length;
    const olderPositive = older.length > 0 ? older.filter(m => (typeof m.mood === 'number' ? m.mood >= 7 : positiveMoods.includes(m.mood))).length / older.length : recentPositive;
    
    if (recentPositive > olderPositive + 0.2) {
      overallTrend = 'improving';
      stressTrend = 'decreasing';
      motivation = 'high';
      confidence = 70;
    } else if (recentPositive < olderPositive - 0.2) {
      overallTrend = 'declining';
      stressTrend = 'increasing';
      motivation = 'low';
      burnoutRisk = 'medium';
      confidence = 65;
    }
  }

  // Check sleep patterns
  if (checkIns.length > 0) {
    const avgSleep = checkIns.reduce((sum, c) => sum + (c.sleepHours || 0), 0) / checkIns.length;
    if (avgSleep < 5) {
      burnoutRisk = 'medium';
      confidence = Math.min(100, confidence + 10);
    }
  }

  // Check streak
  if (userProgress && userProgress.dailyStreak < 3 && userProgress.totalXP > 100) {
    motivation = 'low';
  }

  const recommendations = [];
  if (stressTrend === 'increasing') {
    recommendations.push('Consider a short break or walk to reduce stress');
    recommendations.push('Practice deep breathing exercises');
  }
  if (overallTrend === 'declining') {
    recommendations.push('Try journaling to process your thoughts');
    recommendations.push('Reach out to a friend or loved one');
  }
  if (recommendations.length === 0) {
    recommendations.push('Continue your current wellness routine');
    recommendations.push('Stay consistent with daily check-ins');
    recommendations.push('Keep up the great work!');
  }

  return {
    overallTrend,
    stressTrend,
    burnoutRisk,
    motivation,
    confidence,
    wellnessPrediction: overallTrend === 'improving' 
      ? 'Your wellness trajectory is positive. Keep nurturing your healthy habits!'
      : overallTrend === 'declining'
      ? 'Your wellness has been declining recently. Small consistent actions can help turn this around.'
      : 'Your wellness patterns are relatively stable. Focus on building more positive habits.',
    recommendedActions: recommendations.slice(0, 3),
  };
};

const generatePrediction = async (userId) => {
  try {
    const [moods, chats, checkIns, wellnessInsights, userProgress, recentNotifications] = await Promise.all([
      Mood.find({ userId }).sort({ createdAt: -1 }).limit(MAX_PREDICTIVE_MOODS).lean(),
      Chat.find({ userId }).sort({ createdAt: -1 }).limit(MAX_PREDICTIVE_CHATS).lean(),
      DailyCheckIn.find({ userId }).sort({ createdAt: -1 }).limit(MAX_PREDICTIVE_CHECKINS).lean(),
      WellnessInsights.findOne({ userId }).lean(),
      UserProgress.findOne({ userId }).lean(),
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(MAX_PREDICTIVE_NOTIFICATIONS).lean(),
    ]);

    let prediction;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn('⚠️ GEMINI_API_KEY missing, using fallback prediction');
      prediction = runFallbackPrediction(moods, checkIns, userProgress);
    } else {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = buildPredictivePrompt(userId, moods, chats, checkIns, wellnessInsights, userProgress, recentNotifications);
        
        // Safety check before sending
        const safePromptText = safePrompt(prompt);
        warnIfPromptTooLarge(safePromptText, 'PredictiveWellness');
        
        const result = await fetchWithRetry(model, safePromptText, 2, 1000);
        let text = result.response.text();
        text = text.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
        
        prediction = JSON.parse(text);
        
        // Validate and sanitize
        prediction.overallTrend = ['improving', 'stable', 'declining'].includes(prediction.overallTrend) ? prediction.overallTrend : 'stable';
        prediction.stressTrend = ['increasing', 'decreasing', 'stable'].includes(prediction.stressTrend) ? prediction.stressTrend : 'stable';
        prediction.burnoutRisk = ['low', 'medium', 'high'].includes(prediction.burnoutRisk) ? prediction.burnoutRisk : 'low';
        prediction.motivation = ['high', 'medium', 'low'].includes(prediction.motivation) ? prediction.motivation : 'medium';
        prediction.confidence = Math.max(0, Math.min(100, parseInt(prediction.confidence) || 50));
        prediction.recommendedActions = Array.isArray(prediction.recommendedActions) ? prediction.recommendedActions.slice(0, 5) : [];
      } catch (geminiError) {
        console.error('⚠️ Gemini prediction failed, using fallback:', geminiError.message);
        prediction = runFallbackPrediction(moods, checkIns, userProgress);
      }
    }

    // Store prediction
    const savedPrediction = await PredictionHistory.create({
      userId,
      ...prediction,
    });

    // Generate notifications for concerning trends
    if (prediction.stressTrend === 'increasing' || prediction.burnoutRisk === 'medium' || prediction.burnoutRisk === 'high') {
      await createNotification(userId, {
        title: '💡 Wellness Insight',
        message: prediction.wellnessPrediction || 'We noticed some patterns in your recent wellness data. Consider taking extra care of yourself today.',
        type: 'ai',
        category: 'wellness',
        priority: prediction.burnoutRisk === 'high' ? 'high' : 'medium',
        metadata: {
          source: 'predictive_engine',
          overallTrend: prediction.overallTrend,
          burnoutRisk: prediction.burnoutRisk,
        },
      });
    }

    if (prediction.overallTrend === 'improving' && prediction.confidence > 70) {
      await createNotification(userId, {
        title: '🌟 Positive Trend!',
        message: 'Your wellness has been improving! Keep up the great work with your healthy habits.',
        type: 'motivation',
        category: 'wellness',
        priority: 'medium',
        metadata: {
          source: 'predictive_engine',
          trend: prediction.overallTrend,
        },
      });
    }

    return savedPrediction;
  } catch (error) {
    console.error('❌ Predictive wellness error:', error.message);
    throw error;
  }
};

const getLatestPrediction = async (userId) => {
  try {
    return await PredictionHistory.findOne({ userId }).sort({ generatedAt: -1 }).lean();
  } catch (error) {
    console.error('Failed to get latest prediction:', error.message);
    return null;
  }
};

const getPredictionHistory = async (userId, limit = 10) => {
  try {
    return await PredictionHistory.find({ userId })
      .sort({ generatedAt: -1 })
      .limit(limit)
      .lean();
  } catch (error) {
    console.error('Failed to get prediction history:', error.message);
    return [];
  }
};

module.exports = {
  generatePrediction,
  getLatestPrediction,
  getPredictionHistory,
  runFallbackPrediction,
};
