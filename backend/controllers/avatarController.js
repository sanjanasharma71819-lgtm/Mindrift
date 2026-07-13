const { generateAvatarResponse } = require('../services/avatarService');
const { generateSpeech } = require('../services/ttsService');
const { processGamificationActivity } = require('../services/rewardService');
const { checkBadges, checkAchievements } = require('../services/achievementService');
const { detectLanguage } = require('../services/languageService');
const { queueRequest } = require('../services/requestQueue');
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

const chatWithAvatar = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message) {
      res.status(400);
      throw new Error('Please provide a message');
    }

    let language = req.user.preferredLanguage || 'en';
    if (language === 'en' && message) {
      const detectedLang = detectLanguage(message);
      if (detectedLang !== 'en') {
        language = detectedLang;
      }
    }

    const recentChats = await Chat.find({ userId: req.user._id, type: 'avatar' })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    const recentHistory = recentChats.reverse();

    const aiResponse = await queueRequest(req.user._id.toString(), async () => {
      return await generateAvatarResponse(message, null, recentHistory, language);
    });

    const responsePayload = {
      response: aiResponse.response || 'I am here for you.',
      emotion: aiResponse.emotion || 'Neutral',
      suggestion: aiResponse.suggestion || 'Take a deep breath and relax.',
      highStressDetected: aiResponse.highStressDetected || false,
      language: aiResponse.language || language,
    };

    const includeAudio = req.body.includeAudio !== 'false';

    if (includeAudio) {
      const audioData = await generateSpeech(responsePayload.response, language);
      if (audioData) {
        responsePayload.audio = audioData.audio;
        responsePayload.audioMimeType = audioData.mimeType;
      }
    }

    const backgroundTasks = [];

    backgroundTasks.push(
      Chat.create({
        userId: req.user._id,
        type: 'avatar',
        message: message,
        aiResponse: responsePayload.response,
        emotion: responsePayload.emotion,
        highStressDetected: responsePayload.highStressDetected,
        source: 'text',
      }).then(savedChat => {
        responsePayload.chatId = savedChat._id;
      }).catch(err => {
        console.error('Failed to save avatar chat:', err.message);
      })
    );

    const emotion = responsePayload.emotion;
    const moodScore = EMOTION_TO_MOOD[emotion];

    if (moodScore !== undefined && emotion !== 'Neutral') {
      backgroundTasks.push(
        Mood.create({
          userId: req.user._id,
          mood: moodScore,
          stress:       emotion === 'Stressed' || emotion === 'Anxious' ? 8 : 5,
          productivity: emotion === 'Happy'    || emotion === 'Excited' ? 8 : 5,
          notes: `Auto-detected from avatar chat: "${message.substring(0, 50)}"`,
        }).catch(err => {
          console.error('Failed to log mood:', err.message);
        })
      );
    }

    backgroundTasks.push(
      processGamificationActivity(req.user._id, 'chat')
        .then(() => checkBadges(req.user._id))
        .then(() => checkAchievements(req.user._id))
        .catch(err => {
          console.error('❌ Gamification failed on avatar chat:', err.message);
        })
    );

    Promise.all(backgroundTasks).catch(err => {
      console.error('Background task error:', err.message);
    });

    res.json(responsePayload);
  } catch (error) {
    console.error('🔥 AI Avatar Chat Pipeline Error:', error.message);
    
    const safeErrorResponse = {
      response: "I'm having a little trouble connecting right now. Could you please try again in a moment?",
      emotion: 'Sad',
      suggestion: 'Please try again.',
      highStressDetected: false,
      language: 'en'
    };
    
    if (error.message === '429_TOO_FAST') {
       safeErrorResponse.response = "Please wait a moment before sending another message.";
    } else if (error.message.includes('timeout') || error.message.includes('aborted')) {
       safeErrorResponse.response = "My servers are a bit slow right now. Could you please send that again?";
    }
    
    return res.json(safeErrorResponse);
  }
};

const voiceToAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please provide an audio file');
    }

    const { message } = req.body;

    let language = req.user.preferredLanguage || 'en';
    if (language === 'en' && message) {
      const detectedLang = detectLanguage(message);
      if (detectedLang !== 'en') {
        language = detectedLang;
      }
    }

    const recentChats = await Chat.find({ userId: req.user._id, type: 'avatar' })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    const recentHistory = recentChats.reverse();

    const aiResponse = await queueRequest(req.user._id.toString(), async () => {
      return await generateAvatarResponse(message || '', req.file, recentHistory, language);
    });

    const responsePayload = {
      response: aiResponse.response || 'I am here for you.',
      emotion: aiResponse.emotion || 'Neutral',
      suggestion: aiResponse.suggestion || 'Take a moment for yourself.',
      highStressDetected: aiResponse.highStressDetected || false,
      language: aiResponse.language || language,
    };

    const includeAudio = req.body.includeAudio !== 'false';

    if (includeAudio) {
      const audioData = await generateSpeech(responsePayload.response);
      if (audioData) {
        responsePayload.audio = audioData.audio;
        responsePayload.audioMimeType = audioData.mimeType;
      }
    }

    const backgroundTasks = [];

    backgroundTasks.push(
      Chat.create({
        userId: req.user._id,
        type: 'avatar',
        message: message || '[Voice Message]',
        aiResponse: responsePayload.response,
        emotion: responsePayload.emotion,
        highStressDetected: responsePayload.highStressDetected,
        source: 'voice',
      }).then(savedChat => {
        responsePayload.chatId = savedChat._id;
      }).catch(err => {
        console.error('Failed to save avatar voice chat:', err.message);
      })
    );

    const emotion = responsePayload.emotion;
    const moodScore = EMOTION_TO_MOOD[emotion];

    if (moodScore !== undefined && emotion !== 'Neutral') {
      backgroundTasks.push(
        Mood.create({
          userId: req.user._id,
          mood: moodScore,
          stress:       emotion === 'Stressed' || emotion === 'Anxious' ? 8 : 5,
          productivity: emotion === 'Happy'    || emotion === 'Excited' ? 8 : 5,
          notes: 'Auto-detected from avatar voice message',
        }).catch(err => {
          console.error('Failed to log mood:', err.message);
        })
      );
    }

    backgroundTasks.push(
      processGamificationActivity(req.user._id, 'chat')
        .then(() => checkBadges(req.user._id))
        .then(() => checkAchievements(req.user._id))
        .catch(err => {
          console.error('❌ Gamification failed on avatar voice chat:', err.message);
        })
    );

    Promise.all(backgroundTasks).catch(err => {
      console.error('Background task error:', err.message);
    });

    res.json(responsePayload);
  } catch (error) {
    console.error('🔥 AI Avatar Voice Pipeline Error:', error.message);
    
    const safeErrorResponse = {
      response: "I'm having a little trouble connecting right now. Could you please try again in a moment?",
      emotion: 'Sad',
      suggestion: 'Please try again.',
      highStressDetected: false,
      language: 'en'
    };
    
    if (error.message === '429_TOO_FAST') {
       safeErrorResponse.response = "Please wait a moment before sending another message.";
    } else if (error.message.includes('timeout') || error.message.includes('aborted')) {
       safeErrorResponse.response = "My servers are a bit slow right now. Could you please send that again?";
    }
    
    return res.json(safeErrorResponse);
  }
};

const getAvatarHistory = async (req, res, next) => {
  try {
    const chats = await Chat.find({ userId: req.user._id, type: 'avatar' }).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: chats.length,
      chats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { chatWithAvatar, voiceToAvatar, getAvatarHistory };
