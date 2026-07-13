const Schedule = require('../models/Schedule');

// @desc    Get all schedules for logged-in user
// @route   GET /api/schedule
// @access  Private
const getSchedules = async (req, res, next) => {
  try {
    const { date, completed, category, priority } = req.query;
    
    // Build query
    const query = { userId: req.user._id };
    
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }
    
    if (completed !== undefined) {
      query.completed = completed === 'true';
    }
    
    if (category) {
      query.category = category;
    }
    
    if (priority) {
      query.priority = priority;
    }

    const schedules = await Schedule.find(query).sort({ date: 1, time: 1 });

    res.json({
      success: true,
      count: schedules.length,
      schedules,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single schedule
// @route   GET /api/schedule/:id
// @access  Private
const getSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
      });
    }

    res.json({
      success: true,
      schedule,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new schedule
// @route   POST /api/schedule
// @access  Private
const createSchedule = async (req, res, next) => {
  try {
    const { title, description, date, time, priority, category, reminder, repeat } = req.body;

    if (!title || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, date, and time',
      });
    }

    const schedule = await Schedule.create({
      userId: req.user._id,
      title,
      description: description || '',
      date,
      time,
      priority: priority || 'Medium',
      category: category || 'Personal',
      reminder: reminder !== false,
      repeat: repeat || 'None',
    });

    res.status(201).json({
      success: true,
      schedule,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update schedule
// @route   PUT /api/schedule/:id
// @access  Private
const updateSchedule = async (req, res, next) => {
  try {
    const { title, description, date, time, priority, category, completed, reminder, repeat } = req.body;

    const schedule = await Schedule.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
      });
    }

    // Update fields
    if (title) schedule.title = title;
    if (description !== undefined) schedule.description = description;
    if (date) schedule.date = date;
    if (time) schedule.time = time;
    if (priority) schedule.priority = priority;
    if (category) schedule.category = category;
    if (completed !== undefined) {
      schedule.completed = completed;
      if (completed) {
        schedule.completedAt = new Date();
      } else {
        schedule.completedAt = undefined;
      }
    }
    if (reminder !== undefined) schedule.reminder = reminder;
    if (repeat) schedule.repeat = repeat;

    const updatedSchedule = await schedule.save();

    res.json({
      success: true,
      schedule: updatedSchedule,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete schedule
// @route   DELETE /api/schedule/:id
// @access  Private
const deleteSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
      });
    }

    res.json({
      success: true,
      message: 'Schedule deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle schedule completion
// @route   PATCH /api/schedule/:id/complete
// @access  Private
const toggleComplete = async (req, res, next) => {
  try {
    const schedule = await Schedule.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
      });
    }

    schedule.completed = !schedule.completed;
    if (schedule.completed) {
      schedule.completedAt = new Date();
    } else {
      schedule.completedAt = undefined;
    }

    const updatedSchedule = await schedule.save();

    res.json({
      success: true,
      schedule: updatedSchedule,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming reminders (next 30 minutes)
// @route   GET /api/schedule/reminders/upcoming
// @access  Private
const getUpcomingReminders = async (req, res, next) => {
  try {
    const now = new Date();
    const thirtyMinutesLater = new Date(now.getTime() + 30 * 60 * 1000);

    // Get today's date string
    const today = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().substring(0, 5);
    const thirtyMinTime = thirtyMinutesLater.toTimeString().substring(0, 5);

    const reminders = await Schedule.find({
      userId: req.user._id,
      date: today,
      reminder: true,
      completed: false,
      time: {
        $gte: currentTime,
        $lte: thirtyMinTime,
      },
    }).sort({ time: 1 });

    res.json({
      success: true,
      count: reminders.length,
      reminders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get suggested tasks based on mood
// @route   POST /api/schedule/suggest
// @access  Private
const getSuggestedTasks = async (req, res, next) => {
  try {
    const { mood, stressLevel } = req.body;

    const suggestions = [];

    // Base suggestions on mood
    if (mood === 'Happy' || mood === 'Excited') {
      suggestions.push(
        { title: 'Exercise', category: 'Exercise', priority: 'Medium', reason: 'Maintain your positive energy' },
        { title: 'Complete pending tasks', category: 'Work', priority: 'High', reason: 'Good time to be productive' },
        { title: 'Journal your thoughts', category: 'Study', priority: 'Low', reason: 'Capture your positive mindset' }
      );
    } else if (mood === 'Calm') {
      suggestions.push(
        { title: 'Meditation', category: 'Meditation', priority: 'Medium', reason: 'Maintain your calm state' },
        { title: 'Read a book', category: 'Personal', priority: 'Low', reason: 'Enjoy your peaceful state' },
        { title: 'Plan your week', category: 'Work', priority: 'Medium', reason: 'Good time for planning' }
      );
    } else if (mood === 'Neutral') {
      suggestions.push(
        { title: 'Take a short walk', category: 'Exercise', priority: 'Medium', reason: 'Boost your energy' },
        { title: 'Drink water', category: 'Water', priority: 'Low', reason: 'Stay hydrated' },
        { title: 'Complete pending tasks', category: 'Work', priority: 'Medium', reason: 'Get things done' }
      );
    } else if (mood === 'Sad' || mood === 'Lonely') {
      suggestions.push(
        { title: 'Go for a walk', category: 'Exercise', priority: 'Medium', reason: 'Fresh air helps improve mood' },
        { title: 'Call a friend or family', category: 'Personal', priority: 'High', reason: 'Social connection helps' },
        { title: 'Meditation', category: 'Meditation', priority: 'Medium', reason: 'Calm your mind' },
        { title: 'Journal your feelings', category: 'Study', priority: 'Medium', reason: 'Express your emotions' }
      );
    } else if (mood === 'Anxious' || mood === 'Stressed') {
      suggestions.push(
        { title: 'Deep breathing exercises', category: 'Meditation', priority: 'High', reason: 'Reduce anxiety immediately' },
        { title: 'Take a break', category: 'Personal', priority: 'High', reason: 'Rest is important' },
        { title: 'Drink water', category: 'Water', priority: 'Medium', reason: 'Stay hydrated' },
        { title: 'Light exercise', category: 'Exercise', priority: 'Medium', reason: 'Release stress' }
      );
    } else if (mood === 'Angry') {
      suggestions.push(
        { title: 'Deep breathing', category: 'Meditation', priority: 'High', reason: 'Calm down first' },
        { title: 'Go for a walk', category: 'Exercise', priority: 'High', reason: 'Release tension' },
        { title: 'Write down your feelings', category: 'Study', priority: 'Medium', reason: 'Process emotions' }
      );
    }

    // Adjust based on stress level if provided
    if (stressLevel === 'High') {
      suggestions.unshift(
        { title: 'Take a 10-minute break', category: 'Personal', priority: 'High', reason: 'High stress detected - prioritize rest' },
        { title: 'Meditation', category: 'Meditation', priority: 'High', reason: 'High stress - focus on calm' }
      );
    }

    res.json({
      success: true,
      suggestions: suggestions.slice(0, 5),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSchedules,
  getSchedule,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  toggleComplete,
  getUpcomingReminders,
  getSuggestedTasks,
};
