const express = require('express');
const router = express.Router();
const {
  getSchedules,
  getSchedule,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  toggleComplete,
  getUpcomingReminders,
  getSuggestedTasks,
} = require('../controllers/scheduleController');
const { protect } = require('../middleware/auth');

// All routes are protected - only authenticated users can access
router.use(protect);

// @desc    Get all schedules
// @route   GET /api/schedule
router.get('/', getSchedules);

// @desc    Get single schedule
// @route   GET /api/schedule/:id
router.get('/:id', getSchedule);

// @desc    Create new schedule
// @route   POST /api/schedule
router.post('/', createSchedule);

// @desc    Update schedule
// @route   PUT /api/schedule/:id
router.put('/:id', updateSchedule);

// @desc    Delete schedule
// @route   DELETE /api/schedule/:id
router.delete('/:id', deleteSchedule);

// @desc    Toggle schedule completion
// @route   PATCH /api/schedule/:id/complete
router.patch('/:id/complete', toggleComplete);

// @desc    Get upcoming reminders
// @route   GET /api/schedule/reminders/upcoming
router.get('/reminders/upcoming', getUpcomingReminders);

// @desc    Get suggested tasks based on mood
// @route   POST /api/schedule/suggest
router.post('/suggest', getSuggestedTasks);

module.exports = router;
