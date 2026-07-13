const mongoose = require('mongoose');

const gestureSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Optional as requested
  },
  gesture: {
    type: String,
    enum: ['wave', 'thumbs_up', 'thumbs_down', 'open_palm', 'peace'],
    required: true,
  },
  actionTriggered: {
    type: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Gesture', gestureSchema);
