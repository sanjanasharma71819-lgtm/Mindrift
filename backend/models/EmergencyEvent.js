const mongoose = require('mongoose');

const emergencyEventSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  riskLevel: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low',
    index: true,
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  emergency: {
    type: Boolean,
    default: false,
    index: true,
  },
  avatarMode: {
    type: Boolean,
    default: false,
  },
  reason: {
    type: String,
    trim: true,
  },
  detectedAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
  context: {
    recentMoods: [String],
    recentEmotions: [String],
    wellnessScore: Number,
    hasCheckInToday: Boolean,
  },
}, {
  timestamps: true,
});

// Compound indexes for efficient queries
emergencyEventSchema.index({ userId: 1, detectedAt: -1 });
emergencyEventSchema.index({ userId: 1, riskLevel: 1, detectedAt: -1 });
emergencyEventSchema.index({ emergency: 1, detectedAt: -1 });

module.exports = mongoose.model('EmergencyEvent', emergencyEventSchema);
