const cron = require('node-cron');
const User = require('../models/User');
const {
  createMotivationalNotification,
  createReminderNotification,
  createCheckinNotification,
  createRewardNotification,
  bulkCreateNotifications,
} = require('../services/notificationService');
const DailyCheckIn = require('../models/DailyCheckIn');
const WellnessInsights = require('../models/WellnessInsights');
const logger = require('../utils/logger');

const initNotificationScheduler = () => {
  logger.info('⏰ Initializing Smart Wellness Notification Scheduler...');

  // Morning notification at 8:00 AM
  cron.schedule('0 8 * * *', async () => {
    logger.info('🌅 Running Morning Notification Job');
    await sendScheduledNotifications('morning');
  });

  // Afternoon notification at 1:00 PM
  cron.schedule('0 13 * * *', async () => {
    logger.info('☀️ Running Afternoon Notification Job');
    await sendScheduledNotifications('afternoon');
  });

  // Evening notification at 6:00 PM
  cron.schedule('0 18 * * *', async () => {
    logger.info('🌆 Running Evening Notification Job');
    await sendScheduledNotifications('evening');
  });

  // Night notification at 10:00 PM
  cron.schedule('0 22 * * *', async () => {
    logger.info('🌙 Running Night Notification Job');
    await sendScheduledNotifications('night');
  });

  // Check for incomplete daily check-ins every hour
  cron.schedule('0 * * * *', async () => {
    logger.info('📋 Running Check-in Reminder Job');
    await sendCheckInReminders();
  });

  // Check for daily reward completion every hour
  cron.schedule('0 * * * *', async () => {
    logger.info('🏆 Running Reward Notification Job');
    await checkAndSendRewardNotifications();
  });

  logger.info('✅ All notification schedulers initialized successfully');
};

/**
 * Send scheduled time-based notifications
 */
const sendScheduledNotifications = async (timeOfDay) => {
  try {
    const users = await User.find({}, '_id');
    const notifications = [];

    for (const user of users) {
      switch (timeOfDay) {
        case 'morning':
          notifications.push({
            userId: user._id,
            title: 'Good morning 🌞',
            message: 'How are you feeling today? Start your day with a positive mindset.',
            type: 'reminder',
            category: 'general',
            priority: 'medium',
            scheduledFor: new Date(),
          });
          notifications.push({
            userId: user._id,
            title: 'How\'s your mood today?',
            message: 'Take a moment to log how you\'re feeling. Tracking helps you understand yourself better.',
            type: 'checkin',
            category: 'general',
            priority: 'medium',
            scheduledFor: new Date(),
          });
          break;

        case 'afternoon':
          notifications.push({
            userId: user._id,
            title: '💧 Drink water reminder',
            message: 'Stay hydrated! Drinking water helps maintain energy and focus.',
            type: 'reminder',
            category: 'hydration',
            priority: 'medium',
            scheduledFor: new Date(),
          });
          notifications.push({
            userId: user._id,
            title: 'Take a short break',
            message: 'You\'ve been working hard. Take 5 minutes to stretch and relax.',
            type: 'reminder',
            category: 'exercise',
            priority: 'low',
            scheduledFor: new Date(),
          });
          break;

        case 'evening':
          notifications.push({
            userId: user._id,
            title: 'Time for your evening walk 🚶',
            message: 'A walk in the evening can help clear your mind and reduce stress.',
            type: 'reminder',
            category: 'exercise',
            priority: 'medium',
            scheduledFor: new Date(),
          });
          notifications.push({
            userId: user._id,
            title: 'Meditation reminder 🧘',
            message: 'Take 10 minutes for yourself. Meditation helps reduce anxiety and improve sleep.',
            type: 'reminder',
            category: 'meditation',
            priority: 'medium',
            scheduledFor: new Date(),
          });
          notifications.push({
            userId: user._id,
            title: 'How was your day?',
            message: 'Reflect on your day. What went well? What could be improved tomorrow?',
            type: 'checkin',
            category: 'journaling',
            priority: 'medium',
            scheduledFor: new Date(),
          });
          break;

        case 'night':
          notifications.push({
            userId: user._id,
            title: 'Prepare for sleep 😴',
            message: 'Time to wind down. Avoid screens 30 minutes before bed for better sleep.',
            type: 'reminder',
            category: 'sleep',
            priority: 'high',
            scheduledFor: new Date(),
          });
          notifications.push({
            userId: user._id,
            title: 'Reflect on today\'s achievements',
            message: 'Think about what you accomplished today, no matter how small. You\'re doing great!',
            type: 'motivation',
            category: 'journaling',
            priority: 'medium',
            scheduledFor: new Date(),
          });
          notifications.push({
            userId: user._id,
            title: 'Remember tomorrow is another opportunity',
            message: 'Rest well today. Tomorrow is a fresh start full of possibilities.',
            type: 'motivation',
            category: 'general',
            priority: 'medium',
            scheduledFor: new Date(),
          });
          break;
      }
    }

    if (notifications.length > 0) {
      await bulkCreateNotifications(users.map(u => u._id), notifications[0]);
      // For bulk insert with different messages per user, we'd need to handle individually
      // For simplicity, we'll create them individually
      for (const notif of notifications) {
        await createNotification(notif.userId, {
          title: notif.title,
          message: notif.message,
          type: notif.type,
          category: notif.category,
          priority: notif.priority,
          scheduledFor: notif.scheduledFor,
        });
      }
      logger.info(`✅ Sent ${notifications.length} ${timeOfDay} notifications`);
    }
  } catch (error) {
    logger.error(`❌ Failed to send ${timeOfDay} notifications`, { error: error.message });
  }
};

/**
 * Send check-in reminders to users who haven't checked in today
 */
const sendCheckInReminders = async () => {
  try {
    const users = await User.find({}, '_id');
    const now = new Date();
    const startOfDay = new Date(now.setHours(0, 0, 0, 0));
    const endOfDay = new Date(now.setHours(23, 59, 59, 999));

    for (const user of users) {
      const existingCheckIn = await DailyCheckIn.findOne({
        userId: user._id,
        createdAt: { $gte: startOfDay, $lte: endOfDay },
      });

      if (!existingCheckIn) {
        // Only send reminder if we haven't sent one in the last 4 hours
        const recentReminder = await require('../models/Notification').findOne({
          userId: user._id,
          type: 'checkin',
          createdAt: { $gte: new Date(Date.now() - 4 * 60 * 60 * 1000) },
        });

        if (!recentReminder) {
          await createCheckinNotification(user._id, 'You haven\'t checked in today. How are you feeling?');
        }
      }
    }
  } catch (error) {
    logger.error('❌ Failed to send check-in reminders', { error: error.message });
  }
};

/**
 * Check and send reward notifications for completed daily tasks
 */
const checkAndSendRewardNotifications = async () => {
  try {
    const users = await User.find({}, '_id');
    const now = new Date();
    const startOfDay = new Date(now.setHours(0, 0, 0, 0));
    const endOfDay = new Date(now.setHours(23, 59, 59, 999));

    for (const user of users) {
      // Check if user completed check-in today
      const checkIn = await DailyCheckIn.findOne({
        userId: user._id,
        createdAt: { $gte: startOfDay, $lte: endOfDay },
      });

      // Check if user has mood entries today
      const moodEntry = await require('../models/Mood').findOne({
        userId: user._id,
        createdAt: { $gte: startOfDay, $lte: endOfDay },
      });

      // Check if reward notification already sent today
      const existingReward = await require('../models/Notification').findOne({
        userId: user._id,
        type: 'reward',
        createdAt: { $gte: startOfDay, $lte: endOfDay },
      });

      if (checkIn && moodEntry && !existingReward) {
        await createRewardNotification(user._id, {
          taskName: 'today\'s wellness goals',
          xpEarned: 20,
        });
      }
    }
  } catch (error) {
    logger.error('❌ Failed to check and send reward notifications', { error: error.message });
  }
};

module.exports = {
  initNotificationScheduler,
  sendScheduledNotifications,
  sendCheckInReminders,
  checkAndSendRewardNotifications,
};
