const Emotion = require('../models/Emotion');

// @desc    Store real-time facial emotion data
// @route   POST /api/emotion/detect
// @access  Private
const detectEmotion = async (req, res) => {
  try {
    const { emotion, confidence, timestamp } = req.body;

    if (!emotion || confidence === undefined) {
      return res.status(400).json({ success: false, message: 'Emotion and confidence are required' });
    }

    // Save to DB (non-blocking if we just want to fire and forget, but here we wait to ensure it's saved)
    await Emotion.create({
      userId: req.user._id,
      emotion,
      confidence,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
    });

    return res.status(200).json({ success: true, message: 'Emotion data saved successfully' });
  } catch (error) {
    console.error('[Emotion Controller Error]', error.message);
    // Never crash the frontend if this fails
    return res.status(500).json({ success: false, message: 'Failed to process emotion data gracefully' });
  }
};

module.exports = { detectEmotion };
