const Chat = require('../models/chatModel');

// @desc Get all chat history for logged-in user
// @route GET /api/chat/history
const getChatHistory = async (req, res, next) => {
  try {
    const chats = await Chat.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: chats.length,
      chats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get voice-only chat history for logged-in user
// @route GET /api/chat/voice-history
const getVoiceHistory = async (req, res, next) => {
  try {
    const chats = await Chat.find({ userId: req.user._id, source: 'voice' }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: chats.length,
      chats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getChatHistory, getVoiceHistory };