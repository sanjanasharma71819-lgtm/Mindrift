const Notification = require('../models/Notification');
const logger = require('../utils/logger');

/**
 * Create a new notification
 */
const createNotification = async (userId, data) => {
  try {
    const notification = await Notification.create({
      userId,
      ...data,
    });

    logger.info('Notification created', {
      userId,
      type: data.type,
      category: data.category,
      notificationId: notification._id,
    });

    return notification;
  } catch (error) {
    logger.error('Failed to create notification', { userId, error: error.message });
    throw error;
  }
};

/**
 * Create motivational notification
 */
const createMotivationalNotification = async (userId, customMessage = null) => {
  const messages = [
    { title: 'You\'re doing great! 💪', message: 'Remember, every small step forward is progress. Keep going!' },
    { title: 'Believe in yourself! ⭐', message: 'You have the strength to overcome any challenge. Trust your journey.' },
    { title: 'Stay positive! 🌈', message: 'A positive mindset can change your entire day. Choose positivity!' },
    { title: 'You matter! 💖', message: 'Your feelings are valid, and your wellbeing is important. Take care of yourself.' },
    { title: 'Keep shining! ✨', message: 'Your light inspires others. Don\'t dim your sparkle for anyone.' },
  ];

  const randomMsg = customMessage || messages[Math.floor(Math.random() * messages.length)];

  return createNotification(userId, {
    title: randomMsg.title,
    message: randomMsg.message,
    type: 'motivation',
    category: 'general',
    priority: 'medium',
  });
};

/**
 * Create reminder notification
 */
const createReminderNotification = async (userId, reminderType, customMessage = null) => {
  const reminderMessages = {
    'drink-water': { title: '💧 Hydration Reminder', message: 'Time to drink some water! Stay hydrated for better focus and energy.' },
    'medicine': { title: '💊 Medicine Reminder', message: 'Don\'t forget to take your medication. Your health matters!' },
    'exercise': { title: '🏃 Exercise Time', message: 'Time to get moving! Even a short walk can boost your mood.' },
    'walk': { title: '🚶 Take a Walk', message: 'A fresh air walk can do wonders for your mental clarity.' },
    'meditation': { title: '🧘 Meditation Time', message: 'Take 5 minutes to center yourself. Breathe deeply and find peace.' },
    'journal': { title: '📓 Journal Prompt', message: 'Write down your thoughts. Reflection helps you understand yourself better.' },
    'sleep': { title: '😴 Sleep Reminder', message: 'Time to wind down. A good night\'s sleep is essential for your wellbeing.' },
    'break': { title: '☕ Break Time', message: 'You\'ve been working hard. Take a short break to recharge.' },
    'stretch': { title: '🤸 Stretch Break', message: 'Stretch your body to release tension and improve circulation.' },
  };

  const reminderData = reminderMessages[reminderType] || {
    title: '⏰ Reminder',
    message: customMessage || 'This is your scheduled reminder.',
  };

  return createNotification(userId, {
    title: reminderData.title,
    message: customMessage || reminderData.message,
    type: 'reminder',
    category: reminderType,
    priority: 'medium',
  });
};

/**
 * Create check-in notification
 */
const createCheckinNotification = async (userId, customMessage = null) => {
  const messages = [
    { title: 'How are you feeling? 💭', message: 'Take a moment to check in with yourself. How\'s your mood today?' },
    { title: 'Daily Check-in 🌟', message: 'We\'d love to know how you\'re doing. Share your feelings with us.' },
    { title: 'Time to reflect 🪞', message: 'How has your day been so far? Log your mood to track your progress.' },
    { title: 'Mood check 📊', message: 'Your emotional wellbeing matters. How are you feeling right now?' },
  ];

  const randomMsg = customMessage || messages[Math.floor(Math.random() * messages.length)];

  return createNotification(userId, {
    title: randomMsg.title,
    message: randomMsg.message,
    type: 'checkin',
    category: 'general',
    priority: 'medium',
  });
};

/**
 * Create reward notification
 */
const createRewardNotification = async (userId, rewardData = {}) => {
  const { taskName = 'daily wellness goals', xpEarned = 20 } = rewardData;

  return createNotification(userId, {
    title: 'Congratulations 🎉',
    message: `You completed ${taskName} and earned ${xpEarned} XP! Keep up the great work!`,
    type: 'reward',
    category: 'general',
    priority: 'high',
    metadata: {
      xpEarned,
      taskName,
    },
  });
};

/**
 * Create AI-generated notification (placeholder for future AI integration)
 */
const generateAINotification = async (userId, context = {}) => {
  // Future: Connect to AI Wellness Guardian for personalized notifications
  // For now, return a context-aware placeholder
  
  const hour = new Date().getHours();
  let timeBasedGreeting = 'Hello';
  
  if (hour < 12) timeBasedGreeting = 'Good morning';
  else if (hour < 17) timeBasedGreeting = 'Good afternoon';
  else timeBasedGreeting = 'Good evening';

  return createNotification(userId, {
    title: `${timeBasedGreeting}! 🤖`,
    message: 'This is an AI-generated notification. AI notification system will be available soon.',
    type: 'ai',
    category: 'general',
    priority: 'medium',
    metadata: {
      aiGenerated: true,
      context,
    },
  });
};

/**
 * Get notifications for a user with pagination
 */
const getUserNotifications = async (userId, { page = 1, limit = 20, unreadOnly = false } = {}) => {
  try {
    const skip = (page - 1) * limit;
    
    const query = { userId };
    if (unreadOnly) {
      query.isRead = false;
    }

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(query),
    ]);

    return {
      notifications,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error) {
    logger.error('Failed to fetch notifications', { userId, error: error.message });
    throw error;
  }
};

/**
 * Mark notification as read
 */
const markAsRead = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { 
        isRead: true, 
        readAt: new Date(),
        updatedAt: new Date(),
      },
      { new: true }
    );

    if (!notification) {
      return null;
    }

    logger.info('Notification marked as read', { notificationId, userId });
    return notification;
  } catch (error) {
    logger.error('Failed to mark notification as read', { notificationId, error: error.message });
    throw error;
  }
};

/**
 * Mark all notifications as read for a user
 */
const markAllAsRead = async (userId) => {
  try {
    const result = await Notification.updateMany(
      { userId, isRead: false },
      { 
        isRead: true, 
        readAt: new Date(),
        updatedAt: new Date(),
      }
    );

    logger.info('All notifications marked as read', { userId, count: result.modifiedCount });
    return result.modifiedCount;
  } catch (error) {
    logger.error('Failed to mark all notifications as read', { userId, error: error.message });
    throw error;
  }
};

/**
 * Delete notification
 */
const deleteNotification = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      userId,
    });

    if (!notification) {
      return null;
    }

    logger.info('Notification deleted', { notificationId, userId });
    return notification;
  } catch (error) {
    logger.error('Failed to delete notification', { notificationId, error: error.message });
    throw error;
  }
};

/**
 * Get unread count for a user
 */
const getUnreadCount = async (userId) => {
  try {
    return await Notification.countDocuments({ userId, isRead: false });
  } catch (error) {
    logger.error('Failed to get unread count', { userId, error: error.message });
    throw error;
  }
};

/**
 * Bulk create notifications for multiple users
 */
const bulkCreateNotifications = async (userIds, notificationData) => {
  try {
    const notifications = userIds.map(userId => ({
      userId,
      ...notificationData,
    }));

    const created = await Notification.insertMany(notifications);
    logger.info('Bulk notifications created', { count: created.length, type: notificationData.type });
    return created;
  } catch (error) {
    logger.error('Failed to bulk create notifications', { error: error.message });
    throw error;
  }
};

module.exports = {
  createNotification,
  createMotivationalNotification,
  createReminderNotification,
  createCheckinNotification,
  createRewardNotification,
  generateAINotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  bulkCreateNotifications,
};
