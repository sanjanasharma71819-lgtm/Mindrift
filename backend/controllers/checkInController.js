const DailyCheckIn = require('../models/DailyCheckIn');
const { runWellnessAnalysis } = require('../services/wellnessGuardianService');
const { processGamificationActivity } = require('../services/rewardService');
const { checkBadges, checkAchievements } = require('../services/achievementService');
const { generatePrediction } = require('../services/predictiveWellnessService');

// @desc    Add a daily check-in
// @route   POST /api/checkin
// @access  Private
const addCheckIn = async (req, res, next) => {
  try {
    const { energyLevel, sleepHours, waterIntake } = req.body;

    if (energyLevel === undefined || sleepHours === undefined) {
      res.status(400);
      throw new Error('Please provide energyLevel and sleepHours');
    }

    // Check if user has already checked in today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const existingCheckIn = await DailyCheckIn.findOne({
      userId: req.user._id,
      createdAt: { $gte: startOfToday, $lte: endOfToday }
    });

    if (existingCheckIn) {
      res.status(400);
      throw new Error('You have already completed your check-in for today');
    }

    const checkIn = await DailyCheckIn.create({
      userId: req.user._id,
      energyLevel,
      sleepHours,
      waterIntake: waterIntake || 0,
      completed: true
    });

    // Run Wellness Guardian background analysis asynchronously
    runWellnessAnalysis(req.user._id).catch(err => {
      console.error('❌ Background wellness analysis failed on check-in:', err.message);
    });

    // Run gamification asynchronously
    processGamificationActivity(req.user._id, 'checkin').then(() => {
      return checkBadges(req.user._id);
    }).then(() => {
      return checkAchievements(req.user._id);
    }).catch(err => {
      console.error('❌ Gamification failed on check-in:', err.message);
    });

    // Run predictive wellness asynchronously
    generatePrediction(req.user._id).catch(err => {
      console.error('❌ Predictive wellness failed on check-in:', err.message);
    });

    res.status(201).json(checkIn);
  } catch (error) {
    next(error);
  }
};

// @desc    Get today's check-in status
// @route   GET /api/checkin/today
// @access  Private
const getTodayCheckIn = async (req, res, next) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const checkIn = await DailyCheckIn.findOne({
      userId: req.user._id,
      createdAt: { $gte: startOfToday, $lte: endOfToday }
    });

    res.json({
      completed: !!checkIn,
      checkIn: checkIn || null
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addCheckIn,
  getTodayCheckIn
};
