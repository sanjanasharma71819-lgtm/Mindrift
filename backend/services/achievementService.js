const { unlockBadge, unlockAchievement, getOrCreateProgress } = require('./gamificationService');
const { createNotification } = require('../services/notificationService');
const logger = require('../utils/logger');

/**
 * Check and unlock badges based on user stats
 */
const checkBadges = async (userId) => {
  try {
    const progress = await getOrCreateProgress(userId);
    const newBadges = [];

    // First mood logged
    if (progress.stats.totalMoods >= 1 && !progress.badges.includes('first_mood')) {
      await unlockBadge(userId, 'first_mood');
      newBadges.push('first_mood');
    }

    // First chat
    if (progress.stats.totalChats >= 1 && !progress.badges.includes('first_chat')) {
      await unlockBadge(userId, 'first_chat');
      newBadges.push('first_chat');
    }

    // 7-day streak
    if (progress.dailyStreak >= 7 && !progress.badges.includes('streak_7')) {
      await unlockBadge(userId, 'streak_7');
      newBadges.push('streak_7');
    }

    // 30-day streak
    if (progress.dailyStreak >= 30 && !progress.badges.includes('streak_30')) {
      await unlockBadge(userId, 'streak_30');
      newBadges.push('streak_30');
    }

    // Consistency king
    if (progress.dailyStreak >= 30 && !progress.badges.includes('consistency_king')) {
      await unlockBadge(userId, 'consistency_king');
      newBadges.push('consistency_king');
    }

    // Hydration hero (7 check-ins with water)
    if (progress.stats.totalWaterGlasses >= 7 && !progress.badges.includes('hydration_hero')) {
      await unlockBadge(userId, 'hydration_hero');
      newBadges.push('hydration_hero');
    }

    // Meditation master (50 minutes)
    if (progress.stats.totalMeditationMinutes >= 50 && !progress.badges.includes('meditation_master')) {
      await unlockBadge(userId, 'meditation_master');
      newBadges.push('meditation_master');
    }

    // Journal champion (20 entries)
    if (progress.stats.totalTasks >= 20 && !progress.badges.includes('journal_champion')) {
      await unlockBadge(userId, 'journal_champion');
      newBadges.push('journal_champion');
    }

    // Wellness warrior (500 XP)
    if (progress.totalXP >= 500 && !progress.badges.includes('wellness_warrior')) {
      await unlockBadge(userId, 'wellness_warrior');
      newBadges.push('wellness_warrior');
    }

    // Level 5
    if (progress.currentLevel >= 5 && !progress.badges.includes('level_5')) {
      await unlockBadge(userId, 'level_5');
      newBadges.push('level_5');
    }

    // Level 10
    if (progress.currentLevel >= 10 && !progress.badges.includes('level_10')) {
      await unlockBadge(userId, 'level_10');
      newBadges.push('level_10');
    }

    if (newBadges.length > 0) {
      logger.info(`User ${userId} unlocked new badges: ${newBadges.join(', ')}`);
    }

    return newBadges;
  } catch (error) {
    logger.error('Failed to check badges', { userId, error: error.message });
    return [];
  }
};

/**
 * Check and unlock achievements based on user stats
 */
const checkAchievements = async (userId) => {
  try {
    const progress = await getOrCreateProgress(userId);
    const newAchievements = [];

    // XP milestones
    if (progress.totalXP >= 100 && !progress.achievements.includes('xp_100')) {
      await unlockAchievement(userId, 'xp_100');
      newAchievements.push('xp_100');
    }
    if (progress.totalXP >= 500 && !progress.achievements.includes('xp_500')) {
      await unlockAchievement(userId, 'xp_500');
      newAchievements.push('xp_500');
    }
    if (progress.totalXP >= 1000 && !progress.achievements.includes('xp_1000')) {
      await unlockAchievement(userId, 'xp_1000');
      newAchievements.push('xp_1000');
    }

    // Level achievements
    if (progress.currentLevel >= 2 && !progress.achievements.includes('level_2')) {
      await unlockAchievement(userId, 'level_2');
      newAchievements.push('level_2');
    }
    if (progress.currentLevel >= 5 && !progress.achievements.includes('level_5')) {
      await unlockAchievement(userId, 'level_5');
      newAchievements.push('level_5');
    }
    if (progress.currentLevel >= 10 && !progress.achievements.includes('level_10')) {
      await unlockAchievement(userId, 'level_10');
      newAchievements.push('level_10');
    }

    // Task achievements
    if (progress.stats.totalTasks >= 100 && !progress.achievements.includes('tasks_100')) {
      await unlockAchievement(userId, 'tasks_100');
      newAchievements.push('tasks_100');
    }

    // Mood achievements
    if (progress.stats.totalMoods >= 50 && !progress.achievements.includes('moods_50')) {
      await unlockAchievement(userId, 'moods_50');
      newAchievements.push('moods_50');
    }

    // Streak achievements
    if (progress.dailyStreak >= 7 && !progress.achievements.includes('streak_7')) {
      await unlockAchievement(userId, 'streak_7');
      newAchievements.push('streak_7');
    }
    if (progress.dailyStreak >= 30 && !progress.achievements.includes('streak_30')) {
      await unlockAchievement(userId, 'streak_30');
      newAchievements.push('streak_30');
    }

    if (newAchievements.length > 0) {
      logger.info(`User ${userId} unlocked new achievements: ${newAchievements.join(', ')}`);
    }

    return newAchievements;
  } catch (error) {
    logger.error('Failed to check achievements', { userId, error: error.message });
    return [];
  }
};

module.exports = {
  checkBadges,
  checkAchievements,
};
