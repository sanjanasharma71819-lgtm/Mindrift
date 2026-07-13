const { processActivity, getUserProgress, getLeaderboard, getUserBadges, getUserAchievements } = require('./gamificationService');
const logger = require('../utils/logger');

/**
 * Process activity with full gamification
 */
const processGamificationActivity = async (userId, activityType, metadata = {}) => {
  try {
    return await processActivity(userId, activityType, metadata);
  } catch (error) {
    logger.error('Gamification activity processing failed', { userId, activityType, error: error.message });
    return null;
  }
};

/**
 * Get user progress
 */
const getUserGamificationProgress = async (userId) => {
  try {
    return await getUserProgress(userId);
  } catch (error) {
    logger.error('Failed to get gamification progress', { userId, error: error.message });
    throw error;
  }
};

/**
 * Get leaderboard
 */
const getGamificationLeaderboard = async (limit = 10) => {
  try {
    return await getLeaderboard(limit);
  } catch (error) {
    logger.error('Failed to get gamification leaderboard', { error: error.message });
    throw error;
  }
};

/**
 * Get user badges
 */
const getUserGamificationBadges = async (userId) => {
  try {
    return await getUserBadges(userId);
  } catch (error) {
    logger.error('Failed to get user badges', { userId, error: error.message });
    throw error;
  }
};

/**
 * Get user achievements
 */
const getUserGamificationAchievements = async (userId) => {
  try {
    return await getUserAchievements(userId);
  } catch (error) {
    logger.error('Failed to get user achievements', { userId, error: error.message });
    throw error;
  }
};

module.exports = {
  processGamificationActivity,
  getUserGamificationProgress,
  getGamificationLeaderboard,
  getUserGamificationBadges,
  getUserGamificationAchievements,
};
