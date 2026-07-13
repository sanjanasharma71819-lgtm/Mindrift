const WellnessInsights = require('../models/WellnessInsights');
const { runWellnessAnalysis } = require('../services/wellnessGuardianService');

// @desc    Get pre-computed AI wellness insights for the current user
// @route   GET /api/wellness-insights
// @access  Private
const getWellnessInsights = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Fetch existing insights from DB
    let insights = await WellnessInsights.findOne({ userId });

    // If no insights exist yet, run an initial analysis on the fly
    if (!insights) {
      insights = await runWellnessAnalysis(userId);
    }

    res.json(insights);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWellnessInsights
};
