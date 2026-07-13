const express = require('express');
const router = express.Router();
const { getChatHistory, getVoiceHistory } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

// @desc    Get logged-in user's chat history
// @route   GET /api/chat/history
// @access  Private
router.get('/history', protect, getChatHistory);

// @desc    Get logged-in user's voice-only chat history
// @route   GET /api/chat/voice-history
// @access  Private
router.get('/voice-history', protect, getVoiceHistory);

module.exports = router;