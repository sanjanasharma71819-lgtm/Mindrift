const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { addMood, getMoodHistory, getLatestMood } = require('../controllers/moodController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.post(
  '/',
  protect,
  [
    check('mood', 'Mood must be a number between 1 and 10').isInt({ min: 1, max: 10 }),
    check('stress', 'Stress must be a number between 1 and 10').isInt({ min: 1, max: 10 }),
    check('productivity', 'Productivity must be a number between 1 and 10').isInt({ min: 1, max: 10 }),
    check('notes').optional().isString(),
    validate
  ],
  addMood
);

router.get('/history', protect, getMoodHistory);

router.get('/latest', protect, getLatestMood);

module.exports = router;
