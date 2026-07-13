/**
 * Prompt Safety Utilities - Prevent token overflow
 */

// Hard limits
const MAX_MESSAGES = 10;
const MAX_PROMPT_CHARS = 6000;
const MAX_MESSAGE_CHARS = 200;
const MAX_SUMMARY_CHARS = 500;

/**
 * Truncate text to safe character limit
 */
const truncate = (text, maxChars = MAX_MESSAGE_CHARS) => {
  if (!text) return '';
  if (text.length <= maxChars) return text;
  return text.substring(0, maxChars).trim() + '...';
};

/**
 * Trim conversation history to safe size
 */
const trimConversationHistory = (messages, maxMessages = MAX_MESSAGES) => {
  if (!messages || !Array.isArray(messages)) return [];
  return messages.slice(-maxMessages);
};

/**
 * Build a short summary of older messages
 */
const buildHistorySummary = (messages) => {
  if (!messages || messages.length <= MAX_MESSAGES) return '';
  
  const olderMessages = messages.slice(0, -MAX_MESSAGES);
  const summaryParts = [];
  
  // Count emotions
  const emotionCounts = {};
  olderMessages.forEach(msg => {
    const text = msg.parts?.[0]?.text || msg.message || '';
    const emotionMatch = text.match(/emotion[:\s]+([A-Za-z]+)/i);
    if (emotionMatch) {
      emotionCounts[emotionMatch[1]] = (emotionCounts[emotionMatch[1]] || 0) + 1;
    }
  });
  
  if (Object.keys(emotionCounts).length > 0) {
    const topEmotions = Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([emotion]) => emotion)
      .join(', ');
    summaryParts.push(`Earlier emotions: ${topEmotions}`);
  }
  
  summaryParts.push(`(${olderMessages.length} earlier messages summarized)`);
  
  return truncate(summaryParts.join('. '), MAX_SUMMARY_CHARS);
};

/**
 * Validate and truncate prompt to safe size
 */
const safePrompt = (prompt) => {
  if (!prompt) return '';
  if (prompt.length <= MAX_PROMPT_CHARS) return prompt;
  
  // Try to truncate at a safe point
  const truncated = prompt.substring(0, MAX_PROMPT_CHARS);
  const lastNewline = truncated.lastIndexOf('\n');
  const lastPeriod = truncated.lastIndexOf('.');
  
  // Prefer cutting at sentence boundary
  if (lastPeriod > MAX_PROMPT_CHARS * 0.8) {
    return prompt.substring(0, lastPeriod + 1);
  } else if (lastNewline > MAX_PROMPT_CHARS * 0.8) {
    return prompt.substring(0, lastNewline);
  }
  
  return truncated;
};

/**
 * Build minimal safe chat history for Gemini
 */
const buildSafeChatHistory = (conversationHistory, userId) => {
  const history = conversationHistory[userId] || [];
  const trimmed = trimConversationHistory(history, MAX_MESSAGES);
  
  // Convert to Gemini format and truncate each message
  return trimmed.map(msg => ({
    role: msg.role,
    parts: [{
      text: truncate(msg.parts?.[0]?.text || '', MAX_MESSAGE_CHARS)
    }]
  }));
};

/**
 * Check if prompt is within safe limits
 */
const isPromptSafe = (prompt) => {
  if (!prompt) return true;
  return prompt.length <= MAX_PROMPT_CHARS;
};

/**
 * Log warning if prompt is too large
 */
const warnIfPromptTooLarge = (prompt, source) => {
  if (!prompt) return;
  const size = prompt.length;
  if (size > MAX_PROMPT_CHARS) {
    console.warn(`⚠️ [${source}] Prompt too large: ${size} chars (max: ${MAX_PROMPT_CHARS})`);
  }
};

module.exports = {
  truncate,
  trimConversationHistory,
  buildHistorySummary,
  safePrompt,
  buildSafeChatHistory,
  isPromptSafe,
  warnIfPromptTooLarge,
  MAX_MESSAGES,
  MAX_PROMPT_CHARS,
  MAX_MESSAGE_CHARS,
};
