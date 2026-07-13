const Mood = require('../models/Mood');
const UserProgress = require('../models/UserProgress');
const WellnessInsights = require('../models/WellnessInsights');
const Notification = require('../models/Notification');
const DailyCheckIn = require('../models/DailyCheckIn');
const { getUserGamificationProgress } = require('../services/rewardService');
const { getUnreadCount } = require('../services/notificationService');

// @desc    Get comprehensive dashboard data
// @route   GET /api/dashboard
// @access  Private
const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Fetch mood data
    const allMoods = await Mood.find({ userId }).sort({ createdAt: -1 });
    const totalEntries = allMoods.length;
    let currentMood = 'None';
    let moodStreak = 0;

    if (totalEntries > 0) {
      currentMood = allMoods[0].mood;

      // Calculate streak
      let currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      moodStreak = 0;
      let checkDate = new Date(currentDate);
      const uniqueDates = [...new Set(allMoods.map(m => {
        const d = new Date(m.createdAt);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      }))];

      if (!uniqueDates.includes(checkDate.getTime())) {
        checkDate.setDate(checkDate.getDate() - 1);
        if (!uniqueDates.includes(checkDate.getTime())) {
          uniqueDates.length = 0;
        }
      }

      while (uniqueDates.includes(checkDate.getTime())) {
        moodStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    }

    // 2. Get gamification progress
    const gamification = await getUserGamificationProgress(userId);

    // 3. Get wellness insights
    const wellnessInsights = await WellnessInsights.findOne({ userId }).lean();

    // 4. Get unread notification count
    const unreadNotifications = await getUnreadCount(userId);

    // 5. Get today's check-in status
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const todayCheckIn = await DailyCheckIn.findOne({
      userId,
      createdAt: { $gte: startOfToday, $lte: endOfToday }
    }).lean();

    // 6. Get recent moods for chart (last 7 entries)
    const recentMoodsForChart = allMoods.slice(0, 7).reverse().map(m => ({
      date: m.createdAt,
      mood: m.mood,
      note: m.note || ''
    }));

    // 7. Get mood counts for analytics
    const moodCounts = {};
    allMoods.slice(0, 30).forEach(m => {
      moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1;
    });

    // 8. Calculate stress score from recent moods
    const stressMap = {
      'Happy': 10, 'Calm': 20, 'Neutral': 40, 'Excited': 15,
      'Grateful': 25, 'Sad': 80, 'Lonely': 85, 'Anxious': 90,
      'Stressed': 95, 'Angry': 88
    };
    const recentMoodStress = allMoods.slice(0, 5).map(m => stressMap[m.mood] || 50);
    const avgStress = recentMoodStress.length > 0
      ? Math.round(recentMoodStress.reduce((a, b) => a + b, 0) / recentMoodStress.length)
      : 50;

    // 9. Get recent notifications
    const recentNotifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // 10. Get mood trend data for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weeklyMoods = allMoods.filter(m => m.createdAt >= sevenDaysAgo).reverse();

    res.json({
      success: true,
      data: {
        // Gamification
        xp: gamification?.totalXP || 0,
        currentXP: gamification?.currentXP || 0,
        level: gamification?.currentLevel || 1,
        mindCoins: gamification?.mindCoins || 0,
        dailyStreak: gamification?.dailyStreak || 0,
        highestStreak: gamification?.highestStreak || 0,
        badges: gamification?.badges || [],
        achievements: gamification?.achievements || [],
        wellnessTreeStage: gamification?.wellnessTreeStage || 1,
        wellnessTreeName: gamification?.wellnessTreeName || 'Seed',
        stats: gamification?.stats || {},

        // Wellness
        wellnessScore: wellnessInsights?.wellnessScore || 50,
        moodTrend: wellnessInsights?.moodTrend || { status: 'stable', percentageChange: 0 },
        detectedRisk: wellnessInsights?.detectedRisk || 'Low Risk',
        preferredActivities: wellnessInsights?.preferredActivities || [],
        recommendations: wellnessInsights?.recommendations || [],

        // Mood
        currentMood,
        moodStreak,
        totalEntries,
        recentMoods: allMoods.slice(0, 5),
        moodCounts,
        avgStress,

        // Notifications
        unreadNotifications,
        recentNotifications,

        // Check-in
        todayCheckIn: todayCheckIn ? {
          energyLevel: todayCheckIn.energyLevel,
          sleepHours: todayCheckIn.sleepHours,
          waterIntake: todayCheckIn.waterIntake,
          completed: todayCheckIn.completed,
        } : null,

        // Chart data
        weeklyMoods,
        moodChartData: recentMoodsForChart,
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardData };
