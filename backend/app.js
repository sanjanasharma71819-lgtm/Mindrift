const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middleware/errorHandler');
const { rateLimiter, aiRateLimiter } = require('./middleware/rateLimiter');
const logger = require('./utils/logger');

// Route files
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');
const moodRoutes = require('./routes/moodRoutes');
const emotionRoutes = require('./routes/emotionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const chatRoutes = require('./routes/chatRoutes');
const avatarRoutes = require('./routes/avatarRoutes');
const wellnessInsightsRoutes = require('./routes/wellnessInsightsRoutes');
const checkInRoutes = require('./routes/checkInRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const gamificationRoutes = require('./routes/gamificationRoutes');
const predictiveRoutes = require('./routes/predictiveRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');

const app = express();

const corsOptions = {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));

// General rate limiter for all routes
app.use(rateLimiter());

// Request logging middleware
app.use(logger.http);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check route
app.get('/', (req, res) => {
  res.json({ message: '🌊 MINDRIFT API is running!' });
});

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRateLimiter(), aiRoutes);
app.use('/api/avatar', aiRateLimiter(), avatarRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/emotion', emotionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/wellness-insights', wellnessInsightsRoutes);
app.use('/api/checkin', checkInRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/predictive', predictiveRoutes);
app.use('/api/schedule', scheduleRoutes);

// Global error handler (must be LAST)
app.use(errorHandler);

module.exports = app;
