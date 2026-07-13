const UserProgress = require('../models/UserProgress');
const DailyCheckIn = require('../models/DailyCheckIn');
const Mood = require('../models/Mood');
const Chat = require('../models/chatModel');
const logger = require('../utils/logger');

// XP Configuration
const XP_CONFIG = {
  mood: 10,
  chat: 5,
  water: 5,
  meditation: 20,
  exercise: 20,
  journal: 15,
  dailyReflection: 15,
  dailyTasks: 50,
  weeklyGoal: 100,
};

// Coin Configuration
const COIN_CONFIG = {
  mood: 5,
  dailyTasks: 20,
  weeklyGoal: 50,
};

// Level thresholds
const LEVEL_THRESHOLDS = [
  { level: 1, xpRequired: 0 },
  { level: 2, xpRequired: 100 },
  { level: 3, xpRequired: 250 },
  { level: 4, xpRequired: 500 },
  { level: 5, xpRequired: 1000 },
  { level: 6, xpRequired: 1500 },
  { level: 7, xpRequired: 2100 },
  { level: 8, xpRequired: 2800 },
  { level: 9, xpRequired: 3600 },
  { level: 10, xpRequired: 4500 },
];

// Wellness Tree Stages
const WELLNESS_TREE_STAGES = [
  { stage: 1, name: 'Seed', minXP: 0, minStreak: 0 },
  { stage: 2, name: 'Sprout', minXP: 100, minStreak: 3 },
  { stage: 3, name: 'Plant', minXP: 300, minStreak: 7 },
  { stage: 4, name: 'Young Tree', minXP: 600, minStreak: 14 },
  { stage: 5, name: 'Healthy Tree', minXP: 1000, minStreak: 21 },
  { stage: 6, name: 'Blooming Tree', minXP: 1500, minStreak: 30 },
];

// Badge definitions
const BADGE_DEFINITIONS = {
  first_mood: { name: 'First Mood Logged', icon: '😊', description: 'Logged your first mood entry' },
  first_chat: { name: 'First AI Conversation', icon: '💬', description: 'Had your first chat with AI' },
  streak_7: { name: '7-Day Streak', icon: '🔥', description: 'Maintained a 7-day streak' },
  streak_30: { name: '30-Day Streak', icon: '🌟', description: 'Maintained a 30-day streak' },
  hydration_hero: { name: 'Hydration Hero', icon: '💧', description: 'Logged 7 days of water intake' },
  meditation_master: { name: 'Meditation Master', icon: '🧘', description: 'Completed 10 meditation sessions' },
  journal_champion: { name: 'Journal Champion', icon: '📓', description: 'Wrote 20 journal entries' },
  wellness_warrior: { name: 'Wellness Warrior', icon: '⚔️', description: 'Earned 500 total XP' },
  consistency_king: { name: 'Consistency King', icon: '👑', description: 'Maintained a 30-day streak' },
  level_5: { name: 'Rising Star', icon: '⭐', description: 'Reached Level 5' },
  level_10: { name: 'Wellness Master', icon: '🏆', description: 'Reached Level 10' },
};

// Achievement definitions
const ACHIEVEMENT_DEFINITIONS = {
  xp_100: { name: 'Century Club', description: 'Earned 100 XP', icon: '💯', category: 'xp' },
  xp_500: { name: 'Halfway Hero', description: 'Earned 500 XP', icon: '🚀', category: 'xp' },
  xp_1000: { name: 'XP Master', description: 'Earned 1000 XP', icon: '💎', category: 'xp' },
  level_2: { name: 'Level Up!', description: 'Reached Level 2', icon: '⬆️', category: 'xp' },
  level_5: { name: 'Rising Star', description: 'Reached Level 5', icon: '⭐', category: 'xp' },
  level_10: { name: 'Wellness Master', description: 'Reached Level 10', icon: '🏆', category: 'xp' },
  tasks_100: { name: 'Task Crusher', description: 'Completed 100 tasks', icon: '✅', category: 'tasks' },
  moods_50: { name: 'Mood Tracker', description: 'Logged 50 moods', icon: '📊', category: 'mood' },
  streak_7: { name: 'Week Warrior', description: '7-day streak', icon: '🔥', category: 'streak' },
  streak_30: { name: 'Monthly Master', description: '30-day streak', icon: '🌟', category: 'streak' },
};

/**
 * Get or create user progress
 */
const getOrCreateProgress = async (userId) => {
  let progress = await UserProgress.findOne({ userId });
  if (!progress) {
    progress = await UserProgress.create({ userId });
  }
  return progress;
};

/**
 * Calculate level from total XP
 */
const calculateLevel = (totalXP) => {
  let level = 1;
  for (const threshold of LEVEL_THRESHOLDS) {
    if (totalXP >= threshold.xpRequired) {
      level = threshold.level;
    } else {
      break;
    }
  }
  return level;
};

/**
 * Calculate wellness tree stage based on XP and streak
 */
const calculateTreeStage = (totalXP, dailyStreak) => {
  let stage = 1;
  for (const treeStage of WELLNESS_TREE_STAGES) {
    if (totalXP >= treeStage.minXP && dailyStreak >= treeStage.minStreak) {
      stage = treeStage.stage;
    } else {
      break;
    }
  }
  return stage;
};

/**
 * Award XP and check for level up
 */
const awardXP = async (userId, amount, source, description = '') => {
  try {
    const progress = await getOrCreateProgress(userId);
    const oldLevel = progress.currentLevel;
    
    progress.totalXP += amount;
    progress.currentXP += amount;
    progress.currentLevel = calculateLevel(progress.totalXP);
    
    // Record reward
    await require('../models/Reward').create({
      userId,
      type: 'xp',
      amount,
      source,
      description: description || `Earned ${amount} XP from ${source}`,
    });

    await progress.save();

    // Check for level up
    if (progress.currentLevel > oldLevel) {
      await handleLevelUp(userId, progress.currentLevel, oldLevel);
    }

    return { xpAwarded: amount, newLevel: progress.currentLevel, leveledUp: progress.currentLevel > oldLevel };
  } catch (error) {
    logger.error('Failed to award XP', { userId, error: error.message });
    throw error;
  }
};

/**
 * Award coins
 */
const awardCoins = async (userId, amount, source, description = '') => {
  try {
    const progress = await getOrCreateProgress(userId);
    
    progress.mindCoins += amount;
    await progress.save();

    await require('../models/Reward').create({
      userId,
      type: 'coins',
      amount,
      source,
      description: description || `Earned ${amount} Mind Coins from ${source}`,
    });

    return { coinsAwarded: amount, totalCoins: progress.mindCoins };
  } catch (error) {
    logger.error('Failed to award coins', { userId, error: error.message });
    throw error;
  }
};

/**
 * Handle level up
 */
const handleLevelUp = async (userId, newLevel, oldLevel) => {
  try {
    const progress = await getOrCreateProgress(userId);
    
    // Award level up bonus
    const levelUpBonus = newLevel * 10;
    progress.mindCoins += levelUpBonus;
    await progress.save();

    // Create achievement if milestone
    const achievementKey = `level_${newLevel}`;
    if (ACHIEVEMENT_DEFINITIONS[achievementKey]) {
      await unlockAchievement(userId, achievementKey);
    }

    // Generate notification
    await require('../services/notificationService').createNotification(userId, {
      title: `🎉 Level Up!`,
      message: `Congratulations! You reached Level ${newLevel}! +${levelUpBonus} Mind Coins bonus!`,
      type: 'reward',
      category: 'general',
      priority: 'high',
      metadata: { newLevel, oldLevel, coinsEarned: levelUpBonus },
    });

    logger.info(`User ${userId} leveled up to ${newLevel}`);
    return { newLevel, bonus: levelUpBonus };
  } catch (error) {
    logger.error('Failed to handle level up', { userId, error: error.message });
  }
};

/**
 * Unlock badge
 */
const unlockBadge = async (userId, badgeKey) => {
  try {
    const progress = await getOrCreateProgress(userId);
    
    if (!progress.badges.includes(badgeKey)) {
      progress.badges.push(badgeKey);
      await progress.save();

      const badge = BADGE_DEFINITIONS[badgeKey];
      if (badge) {
        await require('../services/notificationService').createNotification(userId, {
          title: `🏅 Badge Unlocked!`,
          message: `You earned the "${badge.name}" badge! ${badge.icon}`,
          type: 'reward',
          category: 'general',
          priority: 'high',
          metadata: { badgeKey, badgeName: badge.name },
        });
      }

      logger.info(`User ${userId} unlocked badge: ${badgeKey}`);
      return true;
    }
    return false;
  } catch (error) {
    logger.error('Failed to unlock badge', { userId, badgeKey, error: error.message });
    return false;
  }
};

/**
 * Unlock achievement
 */
const unlockAchievement = async (userId, achievementKey) => {
  try {
    const progress = await getOrCreateProgress(userId);
    
    if (!progress.achievements.includes(achievementKey)) {
      progress.achievements.push(achievementKey);
      await progress.save();

      const achievement = ACHIEVEMENT_DEFINITIONS[achievementKey];
      if (achievement) {
        await require('../models/Achievement').create({
          userId,
          achievementId: achievementKey,
          name: achievement.name,
          description: achievement.description,
          icon: achievement.icon,
          category: achievement.category,
        });

        await require('../services/notificationService').createNotification(userId, {
          title: `🎯 Achievement Unlocked!`,
          message: `${achievement.icon} ${achievement.name}: ${achievement.description}`,
          type: 'reward',
          category: 'general',
          priority: 'high',
          metadata: { achievementKey },
        });
      }

      logger.info(`User ${userId} unlocked achievement: ${achievementKey}`);
      return true;
    }
    return false;
  } catch (error) {
    logger.error('Failed to unlock achievement', { userId, achievementKey, error: error.message });
    return false;
  }
};

/**
 * Update streak
 */
const updateStreak = async (userId) => {
  try {
    const progress = await getOrCreateProgress(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActivity = progress.lastActivityDate ? new Date(progress.lastActivityDate) : null;
    if (lastActivity) {
      lastActivity.setHours(0, 0, 0, 0);
    }

    // Check if user was active today
    if (lastActivity && lastActivity.getTime() === today.getTime()) {
      return { streak: progress.dailyStreak, isNewDay: false };
    }

    // Check if user was active yesterday
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (lastActivity && lastActivity.getTime() === yesterday.getTime()) {
      // Continue streak
      progress.dailyStreak += 1;
    } else {
      // Streak broken, reset
      progress.dailyStreak = 1;
    }

    // Update highest streak
    if (progress.dailyStreak > progress.highestStreak) {
      progress.highestStreak = progress.dailyStreak;
    }

    progress.lastActivityDate = today;
    progress.lastStreakDate = today;
    await progress.save();

    // Check for streak badges
    if (progress.dailyStreak === 7) {
      await unlockBadge(userId, 'streak_7');
      await unlockAchievement(userId, 'streak_7');
    } else if (progress.dailyStreak === 30) {
      await unlockBadge(userId, 'streak_30');
      await unlockBadge(userId, 'consistency_king');
      await unlockAchievement(userId, 'streak_30');
    }

    // Streak milestone notifications
    if ([7, 14, 21, 30, 60, 90].includes(progress.dailyStreak)) {
      await require('../services/notificationService').createNotification(userId, {
        title: `🔥 ${progress.dailyStreak}-Day Streak!`,
        message: `Amazing! You've maintained a ${progress.dailyStreak}-day streak. Keep it up!`,
        type: 'motivation',
        category: 'general',
        priority: 'high',
      });
    }

    return { streak: progress.dailyStreak, isNewDay: true };
  } catch (error) {
    logger.error('Failed to update streak', { userId, error: error.message });
    return { streak: 0, isNewDay: false };
  }
};

/**
 * Update wellness tree
 */
const updateWellnessTree = async (userId) => {
  try {
    const progress = await getOrCreateProgress(userId);
    const newStage = calculateTreeStage(progress.totalXP, progress.dailyStreak);
    
    if (newStage > progress.wellnessTreeStage) {
      progress.wellnessTreeStage = newStage;
      await progress.save();

      const stageInfo = WELLNESS_TREE_STAGES.find(s => s.stage === newStage);
      if (stageInfo) {
        await require('../services/notificationService').createNotification(userId, {
          title: `🌳 Wellness Tree Grown!`,
          message: `Your tree has grown to ${stageInfo.name}! Continue your wellness journey.`,
          type: 'reward',
          category: 'general',
          priority: 'high',
          metadata: { stage: newStage, stageName: stageInfo.name },
        });
      }

      logger.info(`User ${userId} wellness tree grew to stage ${newStage}`);
      return { stage: newStage, stageName: stageInfo?.name };
    }
    return null;
  } catch (error) {
    logger.error('Failed to update wellness tree', { userId, error: error.message });
    return null;
  }
};

/**
 * Process activity and award rewards
 */
const processActivity = async (userId, activityType, metadata = {}) => {
  try {
    // Update streak
    await updateStreak(userId);

    // Get progress
    const progress = await getOrCreateProgress(userId);

    // Update stats
    switch (activityType) {
      case 'chat':
        progress.stats.totalChats += 1;
        await awardXP(userId, XP_CONFIG.chat, 'chat', 'AI Chat session');
        break;
      case 'mood':
        progress.stats.totalMoods += 1;
        await awardXP(userId, XP_CONFIG.mood, 'mood', 'Mood check-in');
        await awardCoins(userId, COIN_CONFIG.mood, 'mood', 'Mood check-in coins');
        
        // Check for first mood badge
        if (progress.stats.totalMoods === 1) {
          await unlockBadge(userId, 'first_mood');
        }
        
        // Check for mood tracker achievement
        if (progress.stats.totalMoods === 50) {
          await unlockAchievement(userId, 'moods_50');
        }
        break;
      case 'checkin':
        progress.stats.totalCheckIns += 1;
        await awardXP(userId, XP_CONFIG.dailyReflection, 'checkin', 'Daily check-in');
        break;
      case 'water':
        progress.stats.totalWaterGlasses += 1;
        await awardXP(userId, XP_CONFIG.water, 'water', 'Staying hydrated');
        await awardCoins(userId, 2, 'water', 'Hydration reward');
        break;
      case 'meditation':
        progress.stats.totalMeditationMinutes += metadata.minutes || 5;
        await awardXP(userId, XP_CONFIG.meditation, 'meditation', 'Meditation session');
        
        // Check for meditation master badge
        if (progress.stats.totalMeditationMinutes >= 50) {
          await unlockBadge(userId, 'meditation_master');
        }
        break;
      case 'exercise':
        progress.stats.totalExerciseMinutes += metadata.minutes || 30;
        await awardXP(userId, XP_CONFIG.exercise, 'exercise', 'Exercise session');
        break;
      case 'journal':
        progress.stats.totalTasks += 1;
        await awardXP(userId, XP_CONFIG.journal, 'journal', 'Journal entry');
        break;
      case 'daily_tasks':
        progress.stats.totalTasks += 1;
        await awardXP(userId, XP_CONFIG.dailyTasks, 'daily_tasks', 'Completed daily tasks');
        await awardCoins(userId, COIN_CONFIG.dailyTasks, 'daily_tasks', 'Daily task completion');
        break;
      case 'weekly_goal':
        await awardXP(userId, XP_CONFIG.weeklyGoal, 'weekly_goal', 'Weekly goal completed');
        await awardCoins(userId, COIN_CONFIG.weeklyGoal, 'weekly_goal', 'Weekly goal reward');
        break;
    }

    // Update wellness tree
    await updateWellnessTree(userId);

    // Check for wellness warrior badge
    if (progress.totalXP >= 500 && !progress.badges.includes('wellness_warrior')) {
      await unlockBadge(userId, 'wellness_warrior');
    }

    // Check for achievements
    if (progress.totalXP >= 100 && !progress.achievements.includes('xp_100')) {
      await unlockAchievement(userId, 'xp_100');
    }
    if (progress.totalXP >= 500 && !progress.achievements.includes('xp_500')) {
      await unlockAchievement(userId, 'xp_500');
    }
    if (progress.totalXP >= 1000 && !progress.achievements.includes('xp_1000')) {
      await unlockAchievement(userId, 'xp_1000');
    }
    if (progress.stats.totalTasks >= 100 && !progress.achievements.includes('tasks_100')) {
      await unlockAchievement(userId, 'tasks_100');
    }

    await progress.save();

    return {
      success: true,
      xpAwarded: XP_CONFIG[activityType] || 0,
      coinsAwarded: COIN_CONFIG[activityType] || 0,
      currentLevel: progress.currentLevel,
      totalXP: progress.totalXP,
      mindCoins: progress.mindCoins,
      dailyStreak: progress.dailyStreak,
      wellnessTreeStage: progress.wellnessTreeStage,
    };
  } catch (error) {
    logger.error('Failed to process activity', { userId, activityType, error: error.message });
    throw error;
  }
};

/**
 * Get user progress
 */
const getUserProgress = async (userId) => {
  try {
    const progress = await getOrCreateProgress(userId);
    const treeStage = WELLNESS_TREE_STAGES.find(s => s.stage === progress.wellnessTreeStage);
    
    return {
      currentLevel: progress.currentLevel,
      currentXP: progress.currentXP,
      totalXP: progress.totalXP,
      mindCoins: progress.mindCoins,
      dailyStreak: progress.dailyStreak,
      highestStreak: progress.highestStreak,
      wellnessTreeStage: progress.wellnessTreeStage,
      wellnessTreeName: treeStage?.name || 'Seed',
      badges: progress.badges,
      achievements: progress.achievements,
      stats: progress.stats,
      lastActivityDate: progress.lastActivityDate,
    };
  } catch (error) {
    logger.error('Failed to get user progress', { userId, error: error.message });
    throw error;
  }
};

/**
 * Get leaderboard
 */
const getLeaderboard = async (limit = 10) => {
  try {
    const topUsers = await UserProgress.find()
      .sort({ totalXP: -1 })
      .limit(limit)
      .populate('userId', 'name email')
      .lean();

    return topUsers.map((user, index) => ({
      rank: index + 1,
      userId: user.userId._id,
      name: user.userId.name,
      totalXP: user.totalXP,
      currentLevel: user.currentLevel,
      mindCoins: user.mindCoins,
      dailyStreak: user.dailyStreak,
    }));
  } catch (error) {
    logger.error('Failed to get leaderboard', { error: error.message });
    throw error;
  }
};

/**
 * Get user badges
 */
const getUserBadges = async (userId) => {
  try {
    const progress = await getOrCreateProgress(userId);
    return progress.badges.map(badgeKey => ({
      key: badgeKey,
      ...BADGE_DEFINITIONS[badgeKey],
    }));
  } catch (error) {
    logger.error('Failed to get user badges', { userId, error: error.message });
    throw error;
  }
};

/**
 * Get user achievements
 */
const getUserAchievements = async (userId) => {
  try {
    const achievements = await require('../models/Achievement').find({ userId })
      .sort({ unlockedAt: -1 })
      .lean();
    
    return achievements.map(ach => ({
      ...ach,
      definition: ACHIEVEMENT_DEFINITIONS[ach.achievementId],
    }));
  } catch (error) {
    logger.error('Failed to get user achievements', { userId, error: error.message });
    throw error;
  }
};

module.exports = {
  getOrCreateProgress,
  awardXP,
  awardCoins,
  processActivity,
  getUserProgress,
  getLeaderboard,
  getUserBadges,
  getUserAchievements,
  updateStreak,
  updateWellnessTree,
  unlockBadge,
  unlockAchievement,
  XP_CONFIG,
  COIN_CONFIG,
  LEVEL_THRESHOLDS,
  BADGE_DEFINITIONS,
  ACHIEVEMENT_DEFINITIONS,
};
