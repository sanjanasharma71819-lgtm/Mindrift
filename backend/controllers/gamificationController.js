const { getUserGamificationProgress, getGamificationLeaderboard, getUserGamificationBadges, getUserGamificationAchievements } = require('../services/rewardService');
const { processGamificationActivity } = require('../services/rewardService');
const { checkBadges, checkAchievements } = require('../services/achievementService');
const logger = require('../utils/logger');

// @desc    Get user gamification progress
// @route   GET /api/gamification/progress
// @access  Private
const getProgress = async (req, res, next) => {
  try {
    const progress = await getUserGamificationProgress(req.user._id);
    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get leaderboard
// @route   GET /api/gamification/leaderboard
// @access  Private
const getLeaderboard = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const leaderboard = await getGamificationLeaderboard(limit);
    res.json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user badges
// @route   GET /api/gamification/badges
// @access  Private
const getBadges = async (req, res, next) => {
  try {
    const badges = await getUserGamificationBadges(req.user._id);
    res.json({
      success: true,
      data: badges,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user achievements
// @route   GET /api/gamification/achievements
// @access  Private
const getAchievements = async (req, res, next) => {
  try {
    const achievements = await getUserGamificationAchievements(req.user._id);
    res.json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Process gamification activity (internal use)
// @route   POST /api/gamification/activity
// @access  Private
const processActivity = async (req, res, next) => {
  try {
    const { activityType, metadata } = req.body;
    
    if (!activityType) {
      return res.status(400).json({
        success: false,
        message: 'Activity type is required',
      });
    }

    const result = await processGamificationActivity(req.user._id, activityType, metadata);
    
    if (result) {
      // Check for new badges and achievements
      await checkBadges(req.user._id);
      await checkAchievements(req.user._id);
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProgress,
  getLeaderboard,
  getBadges,
  getAchievements,
  processActivity,
};
