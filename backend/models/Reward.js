const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['xp', 'coins', 'badge', 'achievement', 'streak', 'tree_growth'],
    required: true,
  },
  amount: {
    type: Number,
    default: 0,
  },
  source: {
    type: String,
    enum: ['mood', 'chat', 'checkin', 'exercise', 'meditation', 'journal', 'water', 'streak', 'level_up', 'badge', 'achievement', 'weekly_goal', 'daily_tasks'],
    required: true,
  },
  description: {
    type: String,
    trim: true,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
}, {
  timestamps: true,
});

rewardSchema.index({ userId: 1, createdAt: -1 });
rewardSchema.index({ userId: 1, type: 1, createdAt: -1 });

module.exports = mongoose.model('Reward', rewardSchema);
