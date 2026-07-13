const { GoogleGenerativeAI } = require('@google/generative-ai');
const Mood = require('../models/Mood');
const Chat = require('../models/chatModel');
const DailyCheckIn = require('../models/DailyCheckIn');
const WellnessInsights = require('../models/WellnessInsights');
const { truncate, safePrompt, warnIfPromptTooLarge, MAX_MESSAGES } = require('./promptSafety');
const dotenv = require('dotenv');

dotenv.config();

/**
 * Heuristic fallback calculation in case the Gemini API fails or rate limits
 */
const runFallbackAnalysis = async (userId, moods, chats, checkIns) => {
  console.log('ℹ️ Running heuristic fallback wellness analysis for user:', userId);

  // 1. Calculate Wellness Score
  let totalScore = 50; // Default base

  if (moods.length > 0) {
    const map = {
      'Happy': 90, 'Calm': 80, 'Neutral': 50, 'Sad': 30,
      'Lonely': 20, 'Anxious': 20, 'Stressed': 20, 'Angry': 20,
      'Excited': 95, 'Grateful': 85
    };
    const moodScores = moods.map(m => (typeof m.mood === 'number' ? m.mood : (map[m.mood] || 50)));
    const avgMoodScore = moodScores.reduce((a, b) => a + b, 0) / moodScores.length;
    totalScore = avgMoodScore;
  }

  // Sleep hours check-in bonus
  if (checkIns.length > 0) {
    const avgSleep = checkIns.reduce((sum, c) => sum + c.sleepHours, 0) / checkIns.length;
    if (avgSleep >= 7 && avgSleep <= 9) totalScore += 5;
    else if (avgSleep < 5) totalScore -= 10;
  }

  totalScore = Math.max(0, Math.min(100, Math.round(totalScore)));

  // 2. Determine Risk
  let detectedRisk = 'Low Risk';
  const recentNegativeCount = moods.slice(0, 5).filter(m => 
    (typeof m.mood === 'number' ? m.mood <= 3 : ['Sad', 'Lonely', 'Anxious', 'Stressed', 'Angry'].includes(m.mood))
  ).length;

  if (recentNegativeCount >= 4) {
    detectedRisk = 'High Risk';
  } else if (recentNegativeCount >= 2) {
    detectedRisk = 'Moderate Risk';
  }

  // 3. Determine Trend
  let status = 'stable';
  let percentageChange = 0;
  if (moods.length >= 6) {
    const mid = Math.floor(moods.length / 2);
    const recent = moods.slice(0, mid).map(m => (typeof m.mood === 'number' ? (m.mood >= 7 ? 1 : 0) : (m.mood === 'Happy' || m.mood === 'Calm' || m.mood === 'Excited' ? 1 : 0)));
    const older = moods.slice(mid).map(m => (typeof m.mood === 'number' ? (m.mood >= 7 ? 1 : 0) : (m.mood === 'Happy' || m.mood === 'Calm' || m.mood === 'Excited' ? 1 : 0)));
    const recentRatio = recent.reduce((a,b) => a+b, 0) / mid;
    const olderRatio = older.reduce((a,b) => a+b, 0) / (moods.length - mid);
    
    if (recentRatio > olderRatio + 0.2) {
      status = 'improving';
      percentageChange = Math.round((recentRatio - olderRatio) * 100);
    } else if (recentRatio < olderRatio - 0.2) {
      status = 'declining';
      percentageChange = Math.round((recentRatio - olderRatio) * 100);
    }
  }

  const fallbackRecommendations = [
    { type: 'breathing', text: 'Practice 4-7-8 breathing to calm your nervous system.' },
    { type: 'meditation', text: 'Try a 5-minute quiet mindfulness focus.' },
    { type: 'journaling', text: 'Write down 3 things you are grateful for today.' }
  ];

  return {
    wellnessScore: totalScore,
    moodTrend: { status, percentageChange },
    detectedRisk,
    preferredActivities: ['Deep Breathing', 'Mindful Walk'],
    preferredConversationStyle: 'Supportive & Empathic',
    recommendations: fallbackRecommendations
  };
};

/**
 * Runs the Wellness Guardian AI analysis for a single user
 */
const runWellnessAnalysis = async (userId) => {
  try {
    // 1. Fetch latest entries to check if we can bypass calculation (Caching check)
    const latestMood = await Mood.findOne({ userId }).sort({ createdAt: -1 });
    const latestChat = await Chat.findOne({ userId }).sort({ createdAt: -1 });
    const latestCheckIn = await DailyCheckIn.findOne({ userId }).sort({ createdAt: -1 });

    const dates = [
      latestMood ? latestMood.createdAt : new Date(0),
      latestChat ? latestChat.createdAt : new Date(0),
      latestCheckIn ? latestCheckIn.createdAt : new Date(0)
    ];
    const newestInteractionDate = new Date(Math.max(...dates.map(d => d.getTime())));

    // Check if cached version exists and is up to date
    const existingInsights = await WellnessInsights.findOne({ userId });
    if (existingInsights && existingInsights.lastAnalyzed >= newestInteractionDate) {
      console.log(`⚡ Wellness Guardian: Using cached insights for user ${userId} (no new data)`);
      return existingInsights;
    }

    // 2. Fetch data required for analysis (STRICT LIMITS)
    const moods = await Mood.find({ userId }).sort({ createdAt: -1 }).limit(10);
    const chats = await Chat.find({ userId }).sort({ createdAt: -1 }).limit(8);
    const checkIns = await DailyCheckIn.find({ userId }).sort({ createdAt: -1 }).limit(7);

    // If no user data exists, create a default baseline insight
    if (moods.length === 0 && chats.length === 0 && checkIns.length === 0) {
      const defaultInsights = {
        userId,
        wellnessScore: 50,
        moodTrend: { status: 'stable', percentageChange: 0 },
        detectedRisk: 'Low Risk',
        preferredActivities: ['Journaling'],
        preferredConversationStyle: 'Friendly',
        recommendations: [
          { type: 'wellness', text: 'Log your first mood to start receiving custom recommendations!' }
        ],
        lastAnalyzed: new Date()
      };
      return await WellnessInsights.findOneAndUpdate({ userId }, defaultInsights, { upsert: true, new: true });
    }

    // Prepare text summaries of the user's data for Gemini (SAFE/TRUNCATED)
    const moodSummary = moods.slice(0, 10).map(m => `- ${m.mood} (${truncate(m.note || 'No note', 50)})`).join('\n');
    const chatSummary = chats.slice(0, 8).map(c => `User: "${truncate(c.message, 80)}" | AI: "${truncate(c.aiResponse, 60)}"`).join('\n');
    const checkInSummary = checkIns.slice(0, 7).map(c => `- Energy: ${c.energyLevel}/10, Sleep: ${c.sleepHours} hrs`).join('\n');

    let analysisResults;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      analysisResults = await runFallbackAnalysis(userId, moods, chats, checkIns);
    } else {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `
You are the MINDRIFT AI Wellness Guardian. Your job is to perform background analysis of a user's emotional and behavioral health.

Here is the user's recent data (summarized):

[Mood logs - last 10 entries]
${moodSummary || 'None'}

[Chat messages - last 8 exchanges]
${chatSummary || 'None'}

[Daily check-ins - last 7 entries]
${checkInSummary || 'None'}

Respond with ONLY a raw JSON object containing these exact fields (no markdown, no backticks):
{
  "wellnessScore": 0-100,
  "moodTrend": { "status": "improving" | "stable" | "declining", "percentageChange": number },
  "detectedRisk": "Low Risk" | "Moderate Risk" | "High Risk",
  "preferredActivities": ["activity 1", "activity 2"],
  "preferredConversationStyle": "Supportive" | "Motivational" | "Direct & Directing" | "Calming",
  "recommendations": [
    { "type": "wellness" | "breathing" | "meditation" | "journaling" | "motivation", "text": "suggestion" }
  ]
}
`;

        // Safety check before sending
        const safePromptText = safePrompt(prompt);
        warnIfPromptTooLarge(safePromptText, 'WellnessGuardian');

        const result = await model.generateContent(safePromptText);
        let text = result.response.text();
        text = text.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
        analysisResults = JSON.parse(text);
      } catch (geminiError) {
        console.error('⚠️ Gemini wellness analysis failed, using fallback:', geminiError.message);
        analysisResults = await runFallbackAnalysis(userId, moods, chats, checkIns);
      }
    }

    // 3. Update database insights
    const updateData = {
      userId,
      wellnessScore: analysisResults.wellnessScore,
      moodTrend: analysisResults.moodTrend,
      detectedRisk: analysisResults.detectedRisk,
      preferredActivities: analysisResults.preferredActivities,
      preferredConversationStyle: analysisResults.preferredConversationStyle,
      recommendations: analysisResults.recommendations,
      lastAnalyzed: new Date()
    };

    // If score or risk has changed, push to analysis history
    const historyEntry = {
      wellnessScore: analysisResults.wellnessScore,
      detectedRisk: analysisResults.detectedRisk,
      date: new Date()
    };

    const updatedDoc = await WellnessInsights.findOneAndUpdate(
      { userId },
      { 
        $set: updateData,
        $push: { 
          analysisHistory: {
            $each: [historyEntry],
            $slice: -20 // Limit history to last 20 snapshots
          } 
        }
      },
      { upsert: true, new: true }
    );

    console.log(`✅ Wellness Guardian: Analysis completed for user ${userId}. Score: ${analysisResults.wellnessScore}% (${analysisResults.detectedRisk})`);
    return updatedDoc;
  } catch (error) {
    console.error('❌ Wellness guardian analysis error:', error);
    throw error;
  }
};

module.exports = {
  runWellnessAnalysis
};
