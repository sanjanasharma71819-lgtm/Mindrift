// ============================================================
// MINDRIFT — Gemini AI Service (Production-Ready)
// Hybrid: Gemini API (primary) + Local Smart Engine (fallback)
// Language-Aware: Auto-detects Hindi / Hinglish / English
// ============================================================

const dotenv = require('dotenv');
dotenv.config();

const { detectLanguage } = require('./languageService');
const { getSmartLocalResponse } = require('./localAIService');

// In-memory conversation history per user (up to 20 messages)
const conversationHistory = {};
const MAX_HISTORY = 20;

// ---- Core Gemini system prompt builder ----
const buildSystemPrompt = (lang) => {
  const langRule = {
    en:       'ALWAYS respond in English only.',
    hi:       'हमेशा केवल हिंदी में जवाब दो (Devanagari script). कभी भी English में मत दो।',
    hinglish: 'ALWAYS respond in Hinglish — Roman-script Hindi mixed with English. Example: "Yaar, sach mein bahut tough hai ye. Tu akela nahi hai."',
    es:       'ALWAYS respond in Spanish only.',
    fr:       'ALWAYS respond in French only.',
  };

  return `You are ARIA, a warm and compassionate mental wellness AI companion built into the MINDRIFT app.

PERSONALITY:
- You are like a calm, caring, supportive best friend — NOT a robot or a formal assistant.
- You ALWAYS prioritize emotional understanding before giving suggestions.
- You use short, soft, comforting sentences.
- You use natural emojis sparingly (💙, 🌸, 😊) to feel warm — never overdo it.
- You NEVER use formal, stiff, or clinical language.
- You CAN talk about ANYTHING: coding, studies, life, emotions, jokes, general knowledge.

TONE EXAMPLES:
❌ "I understand your concern. Please elaborate on your situation."
✅ "Hey, I hear you... that sounds really heavy. Tell me more, I'm right here."

❌ "Stress management techniques include mindfulness and exercise."
✅ "That kind of pressure is a lot to carry. Take one breath with me first. 🌬️ What's been the hardest part?"

LANGUAGE RULE (CRITICAL — NEVER BREAK THIS):
${langRule[lang] || langRule.en}
The user's language is "${lang}". You MUST reply in THAT language. Never randomly switch.

RESPONSE FORMAT (REQUIRED — raw JSON only, no markdown, no backticks):
{"response":"your warm, human reply","emotion":"Happy|Sad|Stressed|Lonely|Anxious|Angry|Excited|Neutral","suggestion":"a short, gentle follow-up","highStressDetected":false,"language":"${lang}"}

Set highStressDetected:true ONLY if user seems in genuine emotional crisis (e.g., suicidal thoughts, panic attack).`;
};

// ---- Main AI response function ----
const generateAiResponse = async (userId, userMessage, audioFile = null, preferredLang = 'en', options = {}) => {
  const { isVoice = false } = options;

  if (!conversationHistory[userId]) conversationHistory[userId] = [];

  // ALWAYS detect language from the actual message content — most reliable
  const detectedLang = userMessage ? detectLanguage(userMessage) : preferredLang;
  // Prefer detected over profile setting — except for special languages like 'es', 'fr'
  const lang = (detectedLang !== 'en') ? detectedLang : preferredLang;

  const apiKey = process.env.GEMINI_API_KEY;
  const isValidKey = apiKey && typeof apiKey === 'string' && apiKey.startsWith('AIza') && apiKey.length > 20;

  if (!isValidKey) {
    console.log(`[ARIA] No valid Gemini key — using local engine. Lang: ${lang}`);
    return _localFallback(userMessage, lang, isVoice, userId);
  }

  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);

    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: buildSystemPrompt(lang),
    });

    // Keep last MAX_HISTORY messages for deep context (like ChatGPT memory)
    const history = conversationHistory[userId].slice(-MAX_HISTORY);

    const chat = model.startChat({
      history,
      generationConfig: {
        temperature: 0.75,       // Balanced: creative but focused
        maxOutputTokens: isVoice ? 250 : 900,
        topP: 0.9,
      },
    });

    const timeoutMs = isVoice ? 8000 : 12000;
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs));

    console.log(`[ARIA] Calling Gemini. userId=${userId}, lang=${lang}, voice=${isVoice}`);

    const messagePayload = audioFile
      ? [
          { text: userMessage || 'User sent a voice message' },
          { inlineData: { data: audioFile.buffer.toString('base64'), mimeType: audioFile.mimetype } },
        ]
      : userMessage;

    const result = await Promise.race([chat.sendMessage(messagePayload), timeout]);

    // Clean and parse Gemini's response
    let raw = result.response.text().replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (_) {
      // Gemini returned plain text — wrap it cleanly
      console.warn('[ARIA] Gemini returned non-JSON, wrapping gracefully.');
      parsed = {
        response: raw.substring(0, 600),
        emotion: 'Neutral',
        suggestion: '',
        highStressDetected: false,
      };
    }

    // Always enforce the detected language in the response
    parsed.language = lang;
    if (!parsed.response) parsed.response = 'Hey, I\'m here for you. Tell me more 💙';

    // Save to conversation history
    conversationHistory[userId].push({ role: 'user', parts: [{ text: userMessage || '[voice]' }] });
    conversationHistory[userId].push({ role: 'model', parts: [{ text: parsed.response }] });
    if (conversationHistory[userId].length > MAX_HISTORY) {
      conversationHistory[userId] = conversationHistory[userId].slice(-MAX_HISTORY);
    }

    console.log(`[ARIA] Gemini OK. emotion=${parsed.emotion}, lang=${parsed.language}`);
    return parsed;

  } catch (err) {
    console.warn(`[ARIA] Gemini failed: ${err.message.substring(0, 80)} — switching to local engine.`);
    return _localFallback(userMessage, lang, isVoice, userId);
  }
};

// ---- Local fallback (always succeeds, language-aware) ----
const _localFallback = (userMessage, lang, isVoice, userId) => {
  const local = getSmartLocalResponse(userMessage || 'hello', lang);

  if (isVoice) {
    // Shorter, emoji-free response for TTS
    local.response = local.response
      .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
      .split(/(?<=[.!?।])\s+/)
      .slice(0, 2)
      .join(' ')
      .trim();
  }

  // Save to history even for local responses
  if (userId) {
    if (!conversationHistory[userId]) conversationHistory[userId] = [];
    conversationHistory[userId].push({ role: 'user', parts: [{ text: userMessage || '[voice]' }] });
    conversationHistory[userId].push({ role: 'model', parts: [{ text: local.response }] });
    if (conversationHistory[userId].length > MAX_HISTORY) {
      conversationHistory[userId] = conversationHistory[userId].slice(-MAX_HISTORY);
    }
  }

  return { ...local, language: lang };
};

const clearConversationHistory = (userId) => {
  delete conversationHistory[userId];
  console.log(`[ARIA] Cleared history for user ${userId}`);
};

module.exports = { generateAiResponse, clearConversationHistory };
