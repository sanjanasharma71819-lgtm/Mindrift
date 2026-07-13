const Mood = require('../models/Mood');

const emotionMap = {
  'Happy': 9,
  'Calm': 7,
  'Neutral': 5,
  'Excited': 9,
  'Grateful': 8,
  'Sad': 3,
  'Lonely': 3,
  'Anxious': 2,
  'Stressed': 2,
  'Angry': 2,
};

const formatMoodResponse = (mood) => {
  const obj = mood.toObject ? mood.toObject() : mood;
  if (typeof obj.mood === 'string' && emotionMap[obj.mood] !== undefined) {
    obj.mood = emotionMap[obj.mood];
  }
  if (!obj.notes && obj.note) obj.notes = obj.note;
  if (!obj.note && obj.notes) obj.note = obj.notes;
  return obj;
};

// @desc    Add a new mood entry
// @route   POST /api/mood
// @access  Private
const addMood = async (req, res, next) => {
  try {
    const { mood, stress, productivity, notes } = req.body;

    if (typeof mood !== 'number' || mood < 1 || mood > 10) {
      res.status(400);
      throw new Error('Mood must be a number between 1 and 10');
    }

    if (typeof stress !== 'number' || stress < 1 || stress > 10) {
      res.status(400);
      throw new Error('Stress must be a number between 1 and 10');
    }

    if (typeof productivity !== 'number' || productivity < 1 || productivity > 10) {
      res.status(400);
      throw new Error('Productivity must be a number between 1 and 10');
    }

    if (notes !== undefined && typeof notes !== 'string') {
      res.status(400);
      throw new Error('Notes must be a string');
    }

    const newMood = await Mood.create({
      userId: req.user._id,
      mood,
      stress,
      productivity,
      notes: notes || '',
      note: notes || '',
    });

    res.status(201).json(formatMoodResponse(newMood));
  } catch (error) {
    next(error);
  }
};

// @desc    Get mood history for a user
// @route   GET /api/mood/history
// @access  Private
const getMoodHistory = async (req, res, next) => {
  try {
    const moods = await Mood.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(7)
      .lean();

    res.json(moods.map(formatMoodResponse));
  } catch (error) {
    next(error);
  }
};

// @desc    Get latest mood entry for a user
// @route   GET /api/mood/latest
// @access  Private
const getLatestMood = async (req, res, next) => {
  try {
    const latestMood = await Mood.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    if (!latestMood) {
      return res.status(404).json({ message: 'No mood entries found' });
    }

    res.json(formatMoodResponse(latestMood));
  } catch (error) {
    next(error);
  }
};

module.exports = { addMood, getMoodHistory, getLatestMood };
