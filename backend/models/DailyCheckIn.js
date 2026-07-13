const mongoose = require('mongoose');

const dailyCheckInSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  energyLevel: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
  },
  sleepHours: {
    type: Number,
    min: 0,
    max: 24,
    required: true,
  },
  waterIntake: {
    type: Number, // In ml
    default: 0,
  },
  completed: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('DailyCheckIn', dailyCheckInSchema);
