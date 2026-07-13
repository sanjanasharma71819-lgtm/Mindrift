const { generatePrediction, getLatestPrediction, getPredictionHistory } = require('../services/predictiveWellnessService');

// @desc    Get latest prediction for user
// @route   GET /api/predictive/latest
// @access  Private
const getLatest = async (req, res, next) => {
  try {
    const prediction = await getLatestPrediction(req.user._id);
    
    if (!prediction) {
      return res.json({
        success: true,
        data: null,
        message: 'No predictions available yet. Keep using the app to generate insights!',
      });
    }

    res.json({
      success: true,
      data: prediction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get prediction history
// @route   GET /api/predictive/history
// @access  Private
const getHistory = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const predictions = await getPredictionHistory(req.user._id, limit);
    
    res.json({
      success: true,
      count: predictions.length,
      data: predictions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Trigger new prediction (internal use)
// @route   POST /api/predictive/generate
// @access  Private
const generateNewPrediction = async (req, res, next) => {
  try {
    const prediction = await generatePrediction(req.user._id);
    res.json({
      success: true,
      data: prediction,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLatest,
  getHistory,
  generateNewPrediction,
};
