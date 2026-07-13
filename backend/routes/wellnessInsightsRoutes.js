const express = require('express');
const router = express.Router();
const { getWellnessInsights } = require('../controllers/wellnessInsightsController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getWellnessInsights);

module.exports = router;
