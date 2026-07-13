const Mood = require('../models/Mood');
const Chat = require('../models/chatModel');

// Analyze mood patterns and provide insights
const analyzeMoodPatterns = async (userId) => {
  try {
    const moods = await Mood.find({ userId }).sort({ createdAt: -1 }).limit(30);
    const chats = await Chat.find({ userId }).sort({ createdAt: -1 }).limit(50);

    if (moods.length === 0) {
      return {
        avgMood: null,
        avgStress: null,
        dominantEmotion: 'Neutral',
        moodTrend: 'stable',
        insights: [],
        recommendations: []
      };
    }

    // Calculate mood scores
    const moodScores = moods.map(m => moodToScore(m.mood));
    const avgMood = moodScores.reduce((a, b) => a + b, 0) / moodScores.length;

    // Calculate stress (inverse of mood)
    const stressScores = moodScores.map(s => Math.max(0, 10 - s));
    const avgStress = stressScores.reduce((a, b) => a + b, 0) / stressScores.length;

    // Find dominant emotion
    const emotionCounts = {};
    moods.forEach(m => {
      emotionCounts[m.mood] = (emotionCounts[m.mood] || 0) + 1;
    });
    const dominantEmotion = Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])[0][0];

    // Determine trend (compare first half vs second half)
    let moodTrend = 'stable';
    if (moods.length >= 6) {
      const mid = Math.floor(moods.length / 2);
      const recentAvg = moodScores.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
      const olderAvg = moodScores.slice(mid).reduce((a, b) => a + b, 0) / (moods.length - mid);
      if (recentAvg > olderAvg + 0.5) moodTrend = 'improving';
      else if (recentAvg < olderAvg - 0.5) moodTrend = 'declining';
    }

    // Generate insights
    const insights = [];
    if (avgStress > 6) {
      insights.push('Your stress levels have been elevated recently. Consider incorporating more relaxation activities.');
    }
    if (avgMood > 7) {
      insights.push('You\'ve been in good spirits! Keep up the positive habits.');
    }
    if (moods.length >= 7) {
      const consecutiveDays = calculateConsecutiveDays(moods);
      if (consecutiveDays >= 7) {
        insights.push(`Amazing! You've logged your mood ${consecutiveDays} days in a row.`);
      }
    }

    // Generate recommendations
    const recommendations = [];
    if (avgStress > 5) {
      recommendations.push('Try a 10-minute meditation session today.');
      recommendations.push('Consider a short walk outside during your break.');
    }
    if (dominantEmotion === 'Anxious' || dominantEmotion === 'Stressed') {
      recommendations.push('Deep breathing exercises can help manage anxiety.');
      recommendations.push('Journaling your thoughts may provide clarity.');
    }
    if (moodTrend === 'declining') {
      recommendations.push('It might help to reconnect with activities you enjoy.');
      recommendations.push('Consider talking to a friend or loved one about how you\'re feeling.');
    }

    return {
      avgMood: avgMood.toFixed(1),
      avgStress: avgStress.toFixed(1),
      dominantEmotion,
      moodTrend,
      insights,
      recommendations,
      totalEntries: moods.length
    };
  } catch (error) {
    console.error('Mood analysis error:', error);
    return {
      avgMood: '0',
      avgStress: '0',
      dominantEmotion: 'Neutral',
      moodTrend: 'stable',
      insights: [],
      recommendations: []
    };
  }
};

// Helper: Convert mood string to numeric score
const moodToScore = (mood) => {
  if (typeof mood === 'number') return mood;
  const map = {
    'Happy': 9,
    'Calm': 7,
    'Neutral': 5,
    'Sad': 3,
    'Lonely': 3,
    'Anxious': 2,
    'Stressed': 2,
    'Angry': 2,
    'Excited': 9,
    'Grateful': 8
  };
  return map[mood] || 5;
};

// Helper: Calculate consecutive days with mood entries
const calculateConsecutiveDays = (moods) => {
  if (moods.length === 0) return 0;

  const uniqueDates = [...new Set(moods.map(m => {
    const d = new Date(m.createdAt);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }))].sort((a, b) => b - a);

  let streak = 1;
  for (let i = 0; i < uniqueDates.length - 1; i++) {
    const current = new Date(uniqueDates[i]);
    const next = new Date(uniqueDates[i + 1]);
    current.setHours(0, 0, 0, 0);
    next.setHours(0, 0, 0, 0);

    const diffDays = (current - next) / (1000 * 60 * 60 * 24);
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};

// Get mood analytics for a specific time range
const getMoodAnalytics = async (userId, days = 30) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const moods = await Mood.find({
      userId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: 1 });

    if (moods.length === 0) {
      return {
        period: days,
        data: [],
        summary: {
          avgMood: 0,
          avgStress: 0,
          totalEntries: 0
        }
      };
    }

    const data = moods.map(m => ({
      date: m.createdAt,
      mood: m.mood,
      moodScore: moodToScore(m.mood),
      stressScore: Math.max(0, 10 - moodToScore(m.mood)),
      note: m.note || ''
    }));

    const avgMood = data.reduce((sum, d) => sum + d.moodScore, 0) / data.length;
    const avgStress = data.reduce((sum, d) => sum + d.stressScore, 0) / data.length;

    return {
      period: days,
      data,
      summary: {
        avgMood: avgMood.toFixed(1),
        avgStress: avgStress.toFixed(1),
        totalEntries: data.length
      }
    };
  } catch (error) {
    console.error('Mood analytics error:', error);
    throw error;
  }
};

module.exports = {
  analyzeMoodPatterns,
  getMoodAnalytics,
  moodToScore
};
