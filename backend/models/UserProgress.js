const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  },
  currentLevel: {
    type: Number,
    default: 1,
    min: 1,
  },
  currentXP: {
    type: Number,
    default: 0,
    min: 0,
  },
  totalXP: {
    type: Number,
    default: 0,
    min: 0,
  },
  mindCoins: {
    type: Number,
    default: 0,
    min: 0,
  },
  dailyStreak: {
    type: Number,
    default: 0,
    min: 0,
  },
  highestStreak: {
    type: Number,
    default: 0,
    min: 0,
  },
  lastActivityDate: {
    type: Date,
  },
  lastStreakDate: {
    type: Date,
  },
  wellnessTreeStage: {
    type: Number,
    default: 1,
    min: 1,
    max: 6,
  },
  badges: [{
    type: String,
  }],
  achievements: [{
    type: String,
  }],
  stats: {
    totalChats: { type: Number, default: 0 },
    totalMoods: { type: Number, default: 0 },
    totalCheckIns: { type: Number, default: 0 },
    totalTasks: { type: Number, default: 0 },
    totalWaterGlasses: { type: Number, default: 0 },
    totalMeditationMinutes: { type: Number, default: 0 },
    totalExerciseMinutes: { type: Number, default: 0 },
  },
}, {
  timestamps: true,
});

userProgressSchema.index({ totalXP: -1 });
userProgressSchema.index({ mindCoins: -1 });

module.exports = mongoose.model('UserProgress', userProgressSchema);
