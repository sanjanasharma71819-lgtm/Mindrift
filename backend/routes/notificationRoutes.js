const express = require('express');
const router = express.Router();
const {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

// @desc    Get notifications for logged-in user
// @route   GET /api/notifications
// @access  Private
router.get('/', protect, getNotifications);

// @desc    Get unread notification count
// @route   GET /api/notifications/unread-count
// @access  Private
router.get('/unread-count', protect, getUnreadCount);

// @desc    Get unread notification count (alias for frontend compatibility)
// @route   GET /api/notifications/unread
// @access  Private
router.get('/unread', protect, getUnreadCount);

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
router.patch('/:id/read', protect, markNotificationAsRead);

// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/read-all
// @access  Private
router.patch('/read-all', protect, markAllNotificationsAsRead);

// @desc    Mark all notifications as read (PUT alias for frontend compatibility)
// @route   PUT /api/notifications/read-all
// @access  Private
router.put('/read-all', protect, markAllNotificationsAsRead);

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
router.delete('/:id', protect, deleteNotification);

module.exports = router;
