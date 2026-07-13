const express = require('express');
const router = express.Router();
const {
  getProgress,
  getLeaderboard,
  getBadges,
  getAchievements,
  processActivity,
} = require('../controllers/gamificationController');
const { protect } = require('../middleware/auth');

// @desc    Get gamification progress
// @route   GET /api/gamification/progress
// @access  Private
router.get('/progress', protect, getProgress);

// @desc    Get leaderboard
// @route   GET /api/gamification/leaderboard
// @access  Private
router.get('/leaderboard', protect, getLeaderboard);

// @desc    Get user badges
// @route   GET /api/gamification/badges
// @access  Private
router.get('/badges', protect, getBadges);

// @desc    Get user achievements
// @route   GET /api/gamification/achievements
// @access  Private
router.get('/achievements', protect, getAchievements);

// @desc    Process gamification activity (internal endpoint)
// @route   POST /api/gamification/activity
// @access  Private
router.post('/activity', protect, processActivity);

module.exports = router;
