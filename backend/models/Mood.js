const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  mood: {
    type: Number,
    required: [true, 'Please provide a mood between 1 and 10'],
    min: 1,
    max: 10,
  },
  stress: {
    type: Number,
    default: 5,
    min: 1,
    max: 10,
  },
  productivity: {
    type: Number,
    default: 5,
    min: 1,
    max: 10,
  },
  notes: {
    type: String,
    default: '',
  },
  note: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

moodSchema.index({ userId: 1, createdAt: -1 });

moodSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = Date.now();
  }
  next();
});

module.exports = mongoose.model('Mood', moodSchema);
