const mongoose = require('mongoose');

const wellnessInsightsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  wellnessScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 50,
  },
  moodTrend: {
    status: {
      type: String,
      enum: ['improving', 'stable', 'declining'],
      default: 'stable',
    },
    percentageChange: {
      type: Number,
      default: 0,
    },
  },
  detectedRisk: {
    type: String,
    enum: ['Low Risk', 'Moderate Risk', 'High Risk'],
    default: 'Low Risk',
  },
  preferredActivities: [{
    type: String,
  }],
  preferredConversationStyle: {
    type: String,
    default: 'Neutral',
  },
  recommendations: [{
    type: {
      type: String, // 'wellness', 'breathing', 'meditation', 'journaling', 'motivation'
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
  }],
  lastAnalyzed: {
    type: Date,
    default: Date.now,
  },
  analysisHistory: [{
    wellnessScore: Number,
    detectedRisk: String,
    date: {
      type: Date,
      default: Date.now,
    },
  }],
});

module.exports = mongoose.model('WellnessInsights', wellnessInsightsSchema);
