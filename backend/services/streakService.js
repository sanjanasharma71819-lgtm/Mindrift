const { updateStreak, getOrCreateProgress } = require('./gamificationService');
const logger = require('../utils/logger');

/**
 * Update user streak for activity
 */
const recordActivity = async (userId) => {
  try {
    const result = await updateStreak(userId);
    return result;
  } catch (error) {
    logger.error('Failed to record activity for streak', { userId, error: error.message });
    return { streak: 0, isNewDay: false };
  }
};

/**
 * Get current streak
 */
const getCurrentStreak = async (userId) => {
  try {
    const progress = await getOrCreateProgress(userId);
    return {
      dailyStreak: progress.dailyStreak,
      highestStreak: progress.highestStreak,
      lastActivityDate: progress.lastActivityDate,
    };
  } catch (error) {
    logger.error('Failed to get streak', { userId, error: error.message });
    return { dailyStreak: 0, highestStreak: 0, lastActivityDate: null };
  }
};

/**
 * Check if streak is at risk (missed yesterday)
 */
const checkStreakRisk = async (userId) => {
  try {
    const progress = await getOrCreateProgress(userId);
    
    if (!progress.lastActivityDate) {
      return { atRisk: false, streak: 0 };
    }

    const lastActivity = new Date(progress.lastActivityDate);
    lastActivity.setHours(0, 0, 0, 0);
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // If last activity was before yesterday, streak is at risk
    if (lastActivity.getTime() < yesterday.getTime()) {
      return { atRisk: true, streak: progress.dailyStreak };
    }

    return { atRisk: false, streak: progress.dailyStreak };
  } catch (error) {
    logger.error('Failed to check streak risk', { userId, error: error.message });
    return { atRisk: false, streak: 0 };
  }
};

module.exports = {
  recordActivity,
  getCurrentStreak,
  checkStreakRisk,
};
