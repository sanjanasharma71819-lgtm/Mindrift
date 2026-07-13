const Gesture = require('../models/Gesture');

// @desc    Handle incoming MediaPipe gesture events
// @route   POST /api/gesture/event
// @access  Public (Optional auth)
const handleGesture = async (req, res) => {
  try {
    const { gesture, userId, timestamp } = req.body;

    if (!gesture) {
      return res.status(400).json({ success: false, message: 'Gesture is required' });
    }

    let action = '';
    let message = '';

    switch (gesture) {
      case 'wave':
        action = 'start_conversation';
        message = 'Conversation started';
        break;
      case 'thumbs_up':
        action = 'positive_feedback';
        message = 'That is great to hear! Keep it up 💙';
        break;
      case 'thumbs_down':
        action = 'support_needed';
        message = 'I am here for you. Let us take a deep breath together.';
        break;
      case 'open_palm':
        action = 'stop_speaking';
        message = 'Playback stopped';
        break;
      case 'peace':
        action = 'start_breathing_mode';
        message = 'Breathing mode activated';
        break;
      default:
        return res.status(400).json({ success: false, message: 'Unknown gesture' });
    }

    // Optional analytics logging (fire and forget to keep it fast)
    try {
      Gesture.create({
        userId: userId || null,
        gesture,
        actionTriggered: action,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
      }).catch((err) => console.error('[Gesture Log Error]', err.message));
    } catch (dbErr) {
      console.warn('[Gesture Log Error]', dbErr.message);
    }

    return res.status(200).json({
      success: true,
      action,
      message,
    });
  } catch (error) {
    console.error('[Gesture Handler Error]', error.message);
    // Return graceful fallback instead of crashing
    return res.status(500).json({
      success: false,
      action: 'none',
      message: 'Gesture processed with minor error',
    });
  }
};

module.exports = { handleGesture };
