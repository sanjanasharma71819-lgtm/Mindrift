const mongoose = require('mongoose');

const predictionHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  overallTrend: {
    type: String,
    enum: ['improving', 'stable', 'declining'],
    default: 'stable',
  },
  stressTrend: {
    type: String,
    enum: ['increasing', 'decreasing', 'stable'],
    default: 'stable',
  },
  burnoutRisk: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'low',
  },
  motivation: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium',
  },
  confidence: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  wellnessPrediction: {
    type: String,
    trim: true,
  },
  recommendedActions: [{
    type: String,
  }],
  generatedAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
}, {
  timestamps: true,
});

predictionHistorySchema.index({ userId: 1, generatedAt: -1 });
predictionHistorySchema.index({ userId: 1, burnoutRisk: 1 });

module.exports = mongoose.model('PredictionHistory', predictionHistorySchema);
