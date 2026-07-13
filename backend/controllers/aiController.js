// ============================================================
// MINDRIFT — AI Controller (Production-Ready)
// Handles: Text Chat, Voice Chat, Clear History
// Language-aware errors, no frontend crashes, no data loss
// ============================================================
const Emotion = require("../models/Emotion");
const { generateAiResponse, clearConversationHistory } = require('../services/geminiService');
const { processGamificationActivity } = require('../services/rewardService');
const { checkBadges, checkAchievements } = require('../services/achievementService');
const { detectLanguage, getFriendlyError } = require('../services/languageService');
const { queueRequest } = require('../services/requestQueue');
const { speechToText } = require('../services/sarvamService');
const { generateSpeech } = require('../services/ttsService');
const Chat = require('../models/chatModel');
const Mood = require('../models/Mood');

// Maps emotion strings to mood numeric values (1–10)
const EMOTION_TO_MOOD = {
  Happy:     9,
  Excited:   8,
  Neutral:   5,
  Lonely:    3,
  Sad:       3,
  Anxious:   2,
  Stressed:  2,
  Angry:     2,
};

/**
 * Safely builds a fallback response in the user's language.
 * Ensures the frontend ALWAYS gets a valid JSON response — never a crash.
 */
const buildFallbackResponse = (lang = 'en', errorType = 'default') => ({
  response: getFriendlyError(lang, errorType),
  emotion: 'Neutral',
  suggestion: lang === 'hi'
    ? 'फिर से कोशिश करो 💙'
    : lang === 'hinglish'
    ? 'Phir try karo 💙'
    : 'Please try again 💙',
  highStressDetected: false,
  language: lang,
});

// ============================================================
// @desc    AI Text / Audio Chat
// @route   POST /api/ai/chat
// @access  Private
// ============================================================
const chatWithAi = async (req, res) => {
  // Determine language early so errors are also language-aware
  let lang = req.user?.preferredLanguage || 'en';

  try {
    const { message } = req.body;
    const audioFile = req.file;
    const audioBase64 = req.body.audio;

    let transcript = message ? message.trim() : '';
    let source = 'text';

    // ---- Handle audio input (file upload or base64 blob) ----
    if (!transcript && (audioFile || audioBase64)) {
      let audioBuffer = null;

      if (audioFile) {
        audioBuffer = audioFile.buffer;
        source = 'voice';
      } else if (audioBase64) {
        const cleaned = audioBase64.replace(/^data:audio\/[\w]+;base64,/, '').trim();
        audioBuffer = Buffer.from(cleaned, 'base64');
        source = 'voice';
      }

      if (audioBuffer) {
        try {
          transcript = await speechToText(audioBuffer, lang);
        } catch (sttError) {
          console.error('[ARIA] STT failed:', sttError.message);
          return res.status(200).json({
            response: lang === 'hi'
              ? 'माफ़ करना, मैं आवाज़ नहीं सुन पाया। क्या तुम टाइप करके बता सकते हो? 😊'
              : lang === 'hinglish'
              ? 'Sorry yaar, awaaz clear nahi aayi. Type karke bata sakte ho? 😊'
              : "Sorry, I couldn't catch that audio. Could you type your message instead? 😊",
            emotion: 'Neutral',
            suggestion: 'Try typing your message.',
            highStressDetected: false,
            language: lang,
            hasVoiceResponse: false,
            voiceError: 'Speech-to-text failed. Please try again or type your message.',
          });
        }
      }
    }

    if (!transcript) {
      return res.status(400).json({
        response: 'Please send a message or audio.',
        emotion: 'Neutral',
        suggestion: '',
        highStressDetected: false,
        language: lang,
      });
    }

    const userId = req.user._id.toString();

    // ALWAYS detect language from the actual user message text
    lang = detectLanguage(transcript);
    // If detected is English but user has a non-English preferred language, respect it
    if (lang === 'en' && req.user?.preferredLanguage && req.user.preferredLanguage !== 'en') {
      lang = req.user.preferredLanguage;
    }
    const latestEmotion = await Emotion.findOne({ userId: req.user._id }).sort({ timestamp: -1 });

const detectedEmotion =
latestEmotion?.emotion || "neutral";

    // ---- Call AI (queued to prevent concurrent flooding) ----
    const aiResponse = await queueRequest(userId, async () =>
      generateAiResponse(userId, transcript, null, lang)
    );

    const responsePayload = {
      response:           aiResponse.response           || 'Hey, I\'m here for you 💙',
      emotion:            aiResponse.emotion            || 'Neutral',
      suggestion:         aiResponse.suggestion         || '',
      highStressDetected: aiResponse.highStressDetected || false,
      language:           aiResponse.language           || lang,
    };

    // ---- Generate TTS audio (non-blocking, won't crash if it fails) ----
    try {
      const audioData = await generateSpeech(responsePayload.response, lang);
      if (audioData) {
        responsePayload.audio = audioData.audio;
        responsePayload.audioMimeType = audioData.mimeType;
      }
    } catch (ttsErr) {
      console.warn('[ARIA] TTS skipped:', ttsErr.message);
    }

    // ---- Fire-and-forget background tasks (DB save, gamification) ----
    const emotion = responsePayload.emotion;
    const moodScore = EMOTION_TO_MOOD[emotion];

    Promise.all([
      // Save chat to DB
      Chat.create({
        userId: req.user._id,
        message: transcript,
        aiResponse: responsePayload.response,
        emotion,
        highStressDetected: responsePayload.highStressDetected,
        source,
      }).then(saved => { responsePayload.chatId = saved._id; })
        .catch(err => console.error('[DB] Chat save failed:', err.message)),

      // Log mood (only if we have a valid numeric score)
      moodScore !== undefined
        ? Mood.create({
            userId:       req.user._id,
            mood:         moodScore,
            stress:       emotion === 'Stressed' || emotion === 'Anxious' ? 8 : 5,
            productivity: emotion === 'Happy'    || emotion === 'Excited' ? 8 : 5,
            notes:        `Auto-detected from ${source}: "${transcript.substring(0, 60)}"`,
          }).catch(err => console.error('[DB] Mood save failed:', err.message))
        : Promise.resolve(),

      // Gamification
      processGamificationActivity(req.user._id, 'chat')
        .then(() => checkBadges(req.user._id))
        .then(() => checkAchievements(req.user._id))
        .catch(err => console.error('[ARIA] Gamification error:', err.message)),
    ]).catch(err => console.error('[ARIA] Background task error:', err.message));

    return res.json(responsePayload);

  } catch (error) {
    console.error('[ARIA] Chat pipeline error:', error.message);

    const errorType = error.message === '429_TOO_FAST'
      ? 'rate_limit'
      : (error.message.includes('timeout') || error.message.includes('aborted'))
      ? 'timeout'
      : 'default';

    return res.json(buildFallbackResponse(lang, errorType));
  }
};

// ============================================================
// @desc    AI Voice-Only Chat (audio file)
// @route   POST /api/ai/voice
// @access  Private
// ============================================================
const chatWithVoice = async (req, res) => {
  let lang = req.user?.preferredLanguage || 'en';

  try {
    if (!req.file) {
      return res.status(400).json({
        response: 'Please provide an audio file.',
        emotion: 'Neutral',
        suggestion: '',
        highStressDetected: false,
        language: lang,
      });
    }

    const { message } = req.body;
    const userId = req.user._id.toString();

    // If a transcript hint is provided (e.g. from Web Speech API), detect language from it
    if (message) lang = detectLanguage(message);

    const aiResponse = await queueRequest(userId, async () =>
      generateAiResponse(userId, message || '', req.file, lang, { isVoice: true })
    );

    const responsePayload = {
      response:           aiResponse.response           || 'Hey, I\'m here 💙',
      emotion:            aiResponse.emotion            || 'Neutral',
      suggestion:         aiResponse.suggestion         || '',
      highStressDetected: aiResponse.highStressDetected || false,
      language:           aiResponse.language           || lang,
    };

    // TTS for voice reply
    try {
      const audioData = await generateSpeech(responsePayload.response, lang);
      if (audioData) {
        responsePayload.audio = audioData.audio;
        responsePayload.audioMimeType = audioData.mimeType;
      }
    } catch (ttsErr) {
      console.warn('[ARIA] TTS skipped on voice reply:', ttsErr.message);
    }

    const emotion = responsePayload.emotion;
    const moodScore = EMOTION_TO_MOOD[emotion];

    Promise.all([
      Chat.create({
        userId: req.user._id,
        message: message || '[Voice Message]',
        aiResponse: responsePayload.response,
        emotion,
        highStressDetected: responsePayload.highStressDetected,
        source: 'voice',
      }).then(saved => { responsePayload.chatId = saved._id; })
        .catch(err => console.error('[DB] Voice chat save failed:', err.message)),

      moodScore !== undefined
        ? Mood.create({
            userId:       req.user._id,
            mood:         moodScore,
            stress:       emotion === 'Stressed' || emotion === 'Anxious' ? 8 : 5,
            productivity: emotion === 'Happy'    || emotion === 'Excited' ? 8 : 5,
            notes:        'Auto-detected from voice message',
          }).catch(err => console.error('[DB] Mood save failed:', err.message))
        : Promise.resolve(),

      processGamificationActivity(req.user._id, 'chat')
        .then(() => checkBadges(req.user._id))
        .then(() => checkAchievements(req.user._id))
        .catch(err => console.error('[ARIA] Gamification error (voice):', err.message)),
    ]).catch(err => console.error('[ARIA] Background task error:', err.message));

    return res.json(responsePayload);

  } catch (error) {
    console.error('[ARIA] Voice pipeline error:', error.message);

    const errorType = error.message === '429_TOO_FAST'
      ? 'rate_limit'
      : (error.message.includes('timeout') || error.message.includes('aborted'))
      ? 'timeout'
      : 'default';

    return res.json(buildFallbackResponse(lang, errorType));
  }
};

// ============================================================
// @desc    Clear conversation history (start fresh)
// @route   POST /api/ai/clear
// @access  Private
// ============================================================
const clearChat = async (req, res, next) => {
  try {
    const userId = req.user._id.toString();
    clearConversationHistory(userId);
    res.json({ message: 'Conversation cleared! Starting fresh 🌱' });
  } catch (error) {
    next(error);
  }
};

module.exports = { chatWithAi, chatWithVoice, clearChat };
