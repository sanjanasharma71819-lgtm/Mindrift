const cron = require('node-cron');
const User = require('../models/User');
const Mood = require('../models/Mood');
const Chat = require('../models/chatModel');
const { runWellnessAnalysis } = require('./wellnessGuardianService');

const initCronJobs = () => {
  console.log('⏰ Initializing Background Wellness Guardian Scheduler...');

  // Run every 6 hours: '0 */6 * * *'
  // For testing/development, you can also run it on startup
  cron.schedule('0 */6 * * *', async () => {
    console.log('⏰ Running Scheduled 6-Hour Wellness Guardian Analysis...');
    try {
      const activeThreshold = new Date();
      activeThreshold.setDate(activeThreshold.getDate() - 7); // 7 days active window

      // Get user IDs with recent activity to avoid duplicate calculations for inactive accounts
      const recentMoodUsers = await Mood.distinct('userId', { createdAt: { $gte: activeThreshold } });
      const recentChatUsers = await Chat.distinct('userId', { createdAt: { $gte: activeThreshold } });
      
      const activeUserIds = [...new Set([...recentMoodUsers, ...recentChatUsers])];

      // Fallback: If no recent users, analyze all users in development
      let targetUserIds = activeUserIds;
      if (targetUserIds.length === 0) {
        const allUsers = await User.find({}, '_id');
        targetUserIds = allUsers.map(u => u._id);
      }

      console.log(`⏰ Found ${targetUserIds.length} users to analyze...`);

      for (const userId of targetUserIds) {
        try {
          await runWellnessAnalysis(userId);
        } catch (err) {
          console.error(`❌ Cron error analyzing user ${userId}:`, err.message);
        }
      }
      
      console.log('⏰ Scheduled Wellness Guardian Analysis complete.');
    } catch (error) {
      console.error('❌ Scheduler error:', error);
    }
  });
};

module.exports = {
  initCronJobs
};
