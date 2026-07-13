/**
 * AI Chat Request Queue — production-friendly for multivendor AI APIs.
 * Keeps requests per user sequential so AI responses stay in order,
 * without aggressive rate-limiting that breaks real usage.
 */

const requestQueues = new Map();
const requestTimestamps = new Map();

const MIN_REQUEST_INTERVAL = 800;
const MAX_QUEUE_DEPTH = 50;

const queueRequest = async (userId, requestFn) => {
  if (!requestQueues.has(userId)) {
    requestQueues.set(userId, []);
  }

  const queue = requestQueues.get(userId);

  if (queue.length >= MAX_QUEUE_DEPTH) {
    throw new Error('429_TOO_FAST');
  }

  return new Promise((resolve, reject) => {
    queue.push({ requestFn, resolve, reject });
    processQueue(userId);
  });
};

const processQueue = async (userId) => {
  const queue = requestQueues.get(userId);
  if (!queue || queue.length === 0) return;

  if (queue.processing) return;
  queue.processing = true;

  while (queue.length > 0) {
    const item = queue.shift();

    try {
      const lastTime = requestTimestamps.get(userId) || 0;
      const now = Date.now();
      const timeSinceLast = now - lastTime;

      if (timeSinceLast < MIN_REQUEST_INTERVAL) {
        await new Promise((r) => setTimeout(r, MIN_REQUEST_INTERVAL - timeSinceLast));
      }

      requestTimestamps.set(userId, Date.now());
      const result = await item.requestFn();
      item.resolve(result);
    } catch (error) {
      item.reject(error);
    }
  }

  queue.processing = false;
};

const clearUserQueue = (userId) => {
  requestQueues.delete(userId);
  requestTimestamps.delete(userId);
};

const getQueueStatus = (userId) => {
  const queue = requestQueues.get(userId);
  return {
    queueLength: queue ? queue.length : 0,
    isProcessing: queue ? queue.processing : false,
  };
};

module.exports = {
  queueRequest,
  clearUserQueue,
  getQueueStatus,
};
