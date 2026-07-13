const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    message: {
      type: String,
      required: true,
    },
    aiResponse: {
      type: String,
      required: true,
    },
    emotion: {
      type: String,
      default: 'Neutral',
    },
    highStressDetected: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      enum: ['ai', 'avatar'],
      default: 'ai',
    },
    source: {
      type: String,
      enum: ['text', 'voice'],
      default: 'text',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Chat', chatSchema);