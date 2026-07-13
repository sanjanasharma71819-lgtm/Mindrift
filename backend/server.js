const dotenv = require("dotenv");

// Load environment variables FIRST
dotenv.config();

const app = require("./app");
const connectDB = require("./config/db");
const { initCronJobs } = require("./services/cronScheduler");
const { initNotificationScheduler } = require("./jobs/notificationScheduler");

// Connect to MongoDB
connectDB();

// Start background cron jobs
initCronJobs();

// Start notification scheduler
initNotificationScheduler();

// Port
const PORT = process.env.PORT || 5000;

// Start Server
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`
  );
});

// Handle Unhandled Promise Rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err.message);

  server.close(() => {
    process.exit(1);
  });
});