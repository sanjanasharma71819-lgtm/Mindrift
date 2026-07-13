const express = require('express');
const router = express.Router();
const { handleGesture } = require('../controllers/gestureController');

router.post('/event', handleGesture);

module.exports = router;
