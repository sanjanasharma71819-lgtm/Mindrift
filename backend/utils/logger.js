const logger = {
  info: (message, data = {}) => {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, Object.keys(data).length ? data : '');
  },

  error: (message, error = null) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error ? error.message : '');
    if (error && error.stack) {
      console.error(error.stack);
    }
  },

  warn: (message, data = {}) => {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, Object.keys(data).length ? data : '');
  },

  debug: (message, data = {}) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] ${new Date().toISOString()} - ${message}`, Object.keys(data).length ? data : '');
    }
  },

  http: (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      const logData = {
        method: req.method,
        url: req.originalUrl,
        status: res.statusCode,
        duration: `${duration}ms`,
        ip: req.ip || req.connection.remoteAddress
      };
      if (res.statusCode >= 400) {
        console.error(`[ERROR] ${new Date().toISOString()} - HTTP Request Failed`, logData);
      } else {
        console.log(`[INFO] ${new Date().toISOString()} - HTTP Request`, logData);
      }
    });
    next();
  }
};

module.exports = logger;
