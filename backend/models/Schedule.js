const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: '',
  },
  date: {
    type: Date,
    required: [true, 'Please provide a date'],
  },
  time: {
    type: String,
    required: [true, 'Please provide a time'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide a valid time in HH:MM format'],
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium',
  },
  category: {
    type: String,
    enum: ['Study', 'Exercise', 'Meditation', 'Water', 'Sleep', 'Personal', 'Work'],
    default: 'Personal',
  },
  completed: {
    type: Boolean,
    default: false,
  },
  reminder: {
    type: Boolean,
    default: true,
  },
  repeat: {
    type: String,
    enum: ['None', 'Daily', 'Weekly'],
    default: 'None',
  },
  completedAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Compound index for efficient queries
scheduleSchema.index({ userId: 1, date: 1 });
scheduleSchema.index({ userId: 1, completed: 1 });
scheduleSchema.index({ userId: 1, reminder: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);
