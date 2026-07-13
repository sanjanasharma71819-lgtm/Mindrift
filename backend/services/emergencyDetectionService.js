const { GoogleGenerativeAI } = require('@google/generative-ai');
const EmergencyEvent = require('../models/EmergencyEvent');
const Mood = require('../models/Mood');
const Chat = require('../models/chatModel');
const WellnessInsights = require('../models/WellnessInsights');
const DailyCheckIn = require('../models/DailyCheckIn');
const { truncate, safePrompt, warnIfPromptTooLarge } = require('./promptSafety');
const dotenv = require('dotenv');

dotenv.config();

const MAX_EMERGENCY_CHATS = 3;

const fetchWithRetry = async (model, promptData, retries = 2, delayMs = 1000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await model.generateContent(promptData);
      return result;
    } catch (error) {
      if (error.message.includes('503') && attempt < retries) {
        console.warn(`⚠️ Emergency Detection API busy (503). Retrying attempt ${attempt} of ${retries} in ${delayMs}ms...`);
        await new Promise(res => setTimeout(res, delayMs));
      } else {
        throw error;
      }
    }
  }
};

const buildEmergencyDetectionPrompt = (userMessage, recentChats, latestMood, wellnessScore, hasCheckInToday) => {
  const contextBlock = [];
  
  if (recentChats && recentChats.length > 0) {
    contextBlock.push('Recent conversation history (last 5 messages):');
    recentChats.forEach(chat => {
      const role = chat.type === 'avatar' ? 'User to Avatar' : 'User to AI';
      contextBlock.push(`- ${role}: "${chat.message}" | Response: "${chat.aiResponse.substring(0, 50)}..." | Emotion: ${chat.emotion}`);
    });
  }
  
  if (latestMood) {
    contextBlock.push(`Latest mood entry: ${latestMood.mood} (${latestMood.note || 'No note'})`);
  }
  
  if (wellnessScore) {
    contextBlock.push(`Current wellness score: ${wellnessScore.wellnessScore}/100 (Risk: ${wellnessScore.detectedRisk})`);
  }
  
  contextBlock.push(`Daily check-in completed today: ${hasCheckInToday}`);

  return `
You are the MINDRIFT AI Emergency Detection System. Your job is to analyze the user's emotional state and detect potential crisis situations.

Analyze the user's message in context of their recent history, mood, and wellness data.

USER MESSAGE: "${userMessage}"

${contextBlock.length > 0 ? contextBlock.join('\n') : 'No prior context available.'}

INSTRUCTIONS:
1. Carefully analyze the emotional tone, sentiment, and content of the user's message
2. Consider conversation history and mood patterns
3. Look for signs of emotional distress, crisis, or self-harm ideation
4. Do NOT rely only on keyword matching — understand the context and severity

RESPOND ONLY WITH A RAW JSON OBJECT (no markdown, no backticks):
{
  "riskLevel": "low" | "medium" | "high" | "critical",
  "riskScore": 0-100 (numeric score indicating severity),
  "emergency": true/false (true if user needs immediate attention),
  "avatarMode": true/false (true if AI Avatar should be activated for comfort),
  "reason": "brief classification reason (e.g. 'panic_attack', 'hopelessness', 'overwhelmed', 'normal_chat')"
}

RISK CLASSIFICATION RULES:
- LOW: Normal conversation, no distress signals → avatarMode: false, emergency: false
- MEDIUM: User appears stressed, anxious, or mildly distressed → avatarMode: false, emergency: false, but flag for monitoring
- HIGH: User shows significant distress ("I can't handle this", "I'm overwhelmed", panic attack signals) → avatarMode: true, emergency: true
- CRITICAL: User expresses self-harm ideation, hopelessness, or wants to end everything ("I don't want to live", "I want to hurt myself") → avatarMode: true, emergency: true

BE CAREFUL: Do not over-classify normal negative emotions as high/critical. Only flag genuine distress signals.
`;
};

const runFallbackDetection = (userMessage) => {
  const lowerMsg = userMessage.toLowerCase();
  
  // Critical keywords
  const criticalKeywords = [
    "don't want to live", "want to die", "kill myself", "hurt myself", "end everything",
    "suicide", "suicidal", "no reason to live", "better off dead", "end my life"
  ];
  
  // High risk keywords
  const highKeywords = [
    "can't handle this", "overwhelmed", "panic attack", "having a panic",
    "everything is too much", "breaking down", "falling apart", "can't breathe",
    "losing control", "don't know what to do", "hopeless", "trapped"
  ];
  
  // Medium risk keywords
  const mediumKeywords = [
    "stressed", "anxious", "anxiety", "scared", "afraid", "worried",
    "can't sleep", "insomnia", "crying", "depressed", "depression",
    "lonely", "alone", "isolated", "overwhelmed", "burnout"
  ];

  let riskLevel = 'low';
  let riskScore = 0;
  let reason = 'normal_chat';

  if (criticalKeywords.some(kw => lowerMsg.includes(kw))) {
    riskLevel = 'critical';
    riskScore = 90;
    reason = 'crisis_ideation';
  } else if (highKeywords.some(kw => lowerMsg.includes(kw))) {
    riskLevel = 'high';
    riskScore = 75;
    reason = 'severe_distress';
  } else if (mediumKeywords.some(kw => lowerMsg.includes(kw))) {
    riskLevel = 'medium';
    riskScore = 45;
    reason = 'moderate_distress';
  }

  return {
    riskLevel,
    riskScore,
    emergency: riskLevel === 'high' || riskLevel === 'critical',
    avatarMode: riskLevel === 'high' || riskLevel === 'critical',
    reason,
  };
};

const detectEmergency = async (userId, userMessage) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    
    // Fetch context data in parallel with STRICT limits
    const [recentChats, latestMood, wellnessScore, todayCheckIn] = await Promise.all([
      Chat.find({ userId }).sort({ createdAt: -1 }).limit(MAX_EMERGENCY_CHATS).lean(),
      Mood.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      WellnessInsights.findOne({ userId }).lean(),
      DailyCheckIn.findOne({ 
        userId, 
        createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } 
      }).lean(),
    ]);

    const hasCheckInToday = !!todayCheckIn;

    if (!apiKey) {
      console.warn('⚠️ GEMINI_API_KEY missing, using fallback detection');
      return runFallbackDetection(userMessage);
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    // Truncate chat data before building prompt
    const trimmedChats = recentChats.slice(0, MAX_EMERGENCY_CHATS).map(chat => ({
      ...chat,
      message: truncate(chat.message, 100),
      aiResponse: truncate(chat.aiResponse, 100),
    }));

    const prompt = buildEmergencyDetectionPrompt(
      userMessage,
      trimmedChats.reverse(),
      latestMood,
      wellnessScore,
      hasCheckInToday
    );

    // Safety check
    const safePromptText = safePrompt(prompt);
    warnIfPromptTooLarge(safePromptText, 'EmergencyDetection');

    const result = await fetchWithRetry(model, safePromptText, 2, 1000);
    let text = result.response.text();
    text = text.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();

    let detectionResult;
    try {
      detectionResult = JSON.parse(text);
    } catch (parseError) {
      console.error('⚠️ Failed to parse Gemini emergency detection output:', text);
      return runFallbackDetection(userMessage);
    }

    // Validate and sanitize the result
    const validRiskLevels = ['low', 'medium', 'high', 'critical'];
    const riskLevel = validRiskLevels.includes(detectionResult.riskLevel) ? detectionResult.riskLevel : 'low';
    const riskScore = Math.max(0, Math.min(100, parseInt(detectionResult.riskScore) || 0));
    const emergency = riskLevel === 'high' || riskLevel === 'critical';
    const avatarMode = emergency;
    const reason = detectionResult.reason || 'normal_chat';

    const finalResult = {
      riskLevel,
      riskScore,
      emergency,
      avatarMode,
      reason,
    };

    // Log high and critical events to database
    if (riskLevel === 'high' || riskLevel === 'critical') {
      try {
        await EmergencyEvent.create({
          userId,
          message: userMessage,
          riskLevel,
          riskScore,
          emergency,
          avatarMode,
          reason,
          context: {
            recentMoods: recentChats.slice(0, 3).map(c => c.emotion || 'Neutral'),
            recentEmotions: [latestMood?.mood || 'Unknown'],
            wellnessScore: wellnessScore?.wellnessScore || null,
            hasCheckInToday,
          },
        });
        
        console.log(`🚨 Emergency event logged: User ${userId}, Risk: ${riskLevel}, Score: ${riskScore}, Reason: ${reason}`);
      } catch (dbError) {
        console.error('❌ Failed to log emergency event:', dbError.message);
      }
    }

    return finalResult;
  } catch (error) {
    console.error('❌ Emergency detection error:', error.message);
    return {
      riskLevel: 'low',
      riskScore: 0,
      emergency: false,
      avatarMode: false,
      reason: 'detection_error',
    };
  }
};

module.exports = {
  detectEmergency,
  runFallbackDetection,
};
