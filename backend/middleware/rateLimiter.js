// Simple in-memory rate limiter
const rateLimiter = () => {
  const requests = new Map();

  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute window
    const maxRequests = 30; // max 30 requests per minute

    const userRequests = requests.get(key) || [];

    // Clean old requests outside the window
    const recentRequests = userRequests.filter(time => now - time < windowMs);

    if (recentRequests.length >= maxRequests) {
      return res.status(429).json({
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }

    recentRequests.push(now);
    requests.set(key, recentRequests);

    // Clean up old entries periodically
    if (requests.size > 1000) {
      for (const [k, times] of requests.entries()) {
        const recent = times.filter(t => now - t < windowMs);
        if (recent.length === 0) {
          requests.delete(k);
        } else {
          requests.set(k, recent);
        }
      }
    }

    next();
  };
};

// Strict rate limiter for AI endpoints (protect Gemini quota)
const aiRateLimiter = () => {
  const requests = new Map();

  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowMs = 60 * 1000;
    const maxRequests = 20; // stricter limit for AI endpoints

    const userRequests = requests.get(key) || [];
    const recentRequests = userRequests.filter(time => now - time < windowMs);

    if (recentRequests.length >= maxRequests) {
      return res.status(429).json({
        message: 'AI rate limit exceeded. Please wait a moment before trying again.',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }

    recentRequests.push(now);
    requests.set(key, recentRequests);
    next();
  };
};

module.exports = { rateLimiter, aiRateLimiter };
