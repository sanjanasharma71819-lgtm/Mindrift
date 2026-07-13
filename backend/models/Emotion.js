const mongoose = require('mongoose');

const emotionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  emotion: {
    type: String,
    enum: ['Happy', 'Sad', 'Neutral', 'Angry', 'Stress', 'Surprise'],
    required: true,
  },
  confidence: {
    type: Number,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Index for fast lookup of the latest emotion per user
emotionSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('Emotion', emotionSchema);
