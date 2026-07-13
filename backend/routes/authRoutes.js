const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { signup, login, getProfile, updateLanguage } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.post(
  '/signup',
  [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
    validate
  ],
  signup
);

router.post(
  '/login',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists(),
    validate
  ],
  login
);

router.get('/profile', protect, getProfile);

router.put('/language', protect, [
  check('preferredLanguage', 'Please provide a valid language').isIn(['en', 'hi', 'hinglish', 'es', 'fr']),
  validate
], updateLanguage);

module.exports = router;
