const express = require('express');
const router = express.Router();
const { addCheckIn, getTodayCheckIn } = require('../controllers/checkInController');
const { protect } = require('../middleware/auth');

router.post('/', protect, addCheckIn);
router.get('/today', protect, getTodayCheckIn);

module.exports = router;
