const express = require('express');
const router = express.Router();
const {
  getLatest,
  getHistory,
  generateNewPrediction,
} = require('../controllers/predictiveController');
const { protect } = require('../middleware/auth');

// @desc    Get latest prediction
// @route   GET /api/predictive/latest
// @access  Private
router.get('/latest', protect, getLatest);

// @desc    Get latest prediction (alias for frontend compatibility)
// @route   GET /api/wellness/predictive-insights
// @access  Private
router.get('/predictive-insights', protect, getLatest);

// @desc    Get prediction history
// @route   GET /api/predictive/history
// @access  Private
router.get('/history', protect, getHistory);

// @desc    Generate new prediction (internal)
// @route   POST /api/predictive/generate
// @access  Private
router.post('/generate', protect, generateNewPrediction);

module.exports = router;
