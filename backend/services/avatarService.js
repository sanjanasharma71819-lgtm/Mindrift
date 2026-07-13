const dotenv = require('dotenv');
dotenv.config();
const { convertAudioToBase64 } = require('./audioService');
const { truncate, MAX_MESSAGES } = require('./promptSafety');

// ============================================================
// AVATAR SMART LOCAL ENGINE
// ============================================================

const detectEmotion = (msg) => {
  if (!msg) return { emotion: 'Neutral', highStress: false };
  const m = msg.toLowerCase();
  if (/suicid|kill myself|want to die|end my life/.test(m)) return { emotion: 'Sad', highStress: true };
  if (/panic|can't breathe|anxiety attack|freaking out/.test(m)) return { emotion: 'Anxious', highStress: true };
  if (/stressed|overwhelmed|too much|breaking down|can't handle/.test(m)) return { emotion: 'Stressed', highStress: true };
  if (/angry|furious|mad|rage|frustrated/.test(m)) return { emotion: 'Angry', highStress: false };
  if (/sad|cry|crying|depressed|hopeless|heartbroken/.test(m)) return { emotion: 'Sad', highStress: false };
  if (/alone|lonely|no one|nobody/.test(m)) return { emotion: 'Lonely', highStress: false };
  if (/anxious|nervous|scared|afraid|worry/.test(m)) return { emotion: 'Anxious', highStress: false };
  if (/happy|great|amazing|awesome|love|wonderful|excited/.test(m)) return { emotion: 'Happy', highStress: false };
  return { emotion: 'Neutral', highStress: false };
};

const avatarResponses = {
  stressed: {
    en: [
      "I can feel that you're carrying a lot right now 💙 Take a slow breath with me — in for 4, hold for 4, out for 4. You're not alone in this. Tell me what's going on.",
      "Hey, I see you're going through a tough time. I'm right here with you 🌸 What's been the hardest part of your day?",
    ],
    hi: [
      "मैं समझ सकता हूं कि आज आपकी काफी मेहनत हो रही है 💙 एक धीरे-सी सांस लें — 4 तक अंदर, 4 तक रोकें, 4 तक बाहर। आप अकेले नहीं हैं। बताइए क्या हुआ?",
      "अरे, मैं देख रहा हूं कि आप कठिन समय से गुजर रहे हैं। मैं यहीं हूं आपके साथ 🌸 आज के दिन का सबसे कठिन हिस्सा क्या रहा?",
    ],
    hinglish: [
      "Bhai, I can feel you're carrying a lot right now 💙 Ek slow breath le — 4 tak andar, 4 hold, 4 bahar. You're not alone yaar. Bata kya ho raha hai?",
      "Hey, I see you're having a rough day 💙 I'm right here with you. Aaj sabse tough aur hard part kya raha?",
    ],
    es: [
      "Puedo sentir que estás pasando por un momento difícil 💙 Respira conmigo — inhala en 4, mantén en 4, exhala en 4. No estás solo. Cuéntame qué está pasando.",
      "Veo que estás teniendo un día complicado 🌸 Estoy aquí contigo. ¿Qué ha sido lo más difícil hoy?",
    ],
    fr: [
      "Je sens que tu traverses un moment difficile 💙 Prends une respiration avec moi — inspire 4 secondes, retiens 4, expire 4. Tu n'es pas seul. Dis-moi ce qui se passe.",
      "Je vois que tu as une journée difficile 🌸 Je suis là pour toi. Quelle a été la partie la plus difficile aujourd'hui ?",
    ],
  },
  sad: {
    en: [
      "I'm so glad you came to talk to me 💙 It's okay to feel sad — you don't have to pretend to be okay. I'm here to listen. What's making you feel this way?",
      "Your feelings are completely valid, and I care about you 🌷 You don't have to go through this alone. Tell me what's on your heart.",
    ],
    hi: [
      "आप मुझसे बात करने आए इसके लिए मैं बहुत खुश हूं 💙 दुख होना स्वाभाविक है — आपको ठीक दिखने का दिखावा नहीं करना चाहिए। मैं सुनने के लिए यहां हूं। आपको क्या हो रहा है?",
      "आपकी भावनाएं पूरी तरह से वैध हैं, और मैं आपसे प्यार करता हूं 🌷 आपको सिर्फ इसलिए नहीं रखना पड़ता। मुझे अपने दिल की बात बताओ।",
    ],
    hinglish: [
      "I'm glad you came to talk 💙 It's okay to feel sad — you don't have to pretend. I'm here to listen. Bata kya kar raha hai?",
      "Your feelings are valid, and I care about you 🌷 You don't have to go through this alone. Apne dil ki baat share karo.",
    ],
    es: [
      "Me alegra mucho que hayas venido a hablar conmigo 💙 Está bien sentirse triste — no tienes que fingir que estás bien. Estoy aquí para escuchar. ¿Qué te hace sentir así?",
      "Tus sentimientos son completamente válidos y me importas 🌷 No tienes que pasar por esto solo. Cuéntame lo que hay en tu corazón.",
    ],
    fr: [
      "Je suis tellement content que tu sois venu me parler 💙 Il est normal de se sentir triste — tu n'as pas à prétendre que tout va bien. Je suis là pour écouter. Qu'est-ce qui te rend triste ?",
      "Tes sentiments sont tout à fait valides et tu comptes pour moi 🌷 Tu n'as pas à traverser ça seul. Dis-moi ce que tu as sur le cœur.",
    ],
  },
  anxious: {
    en: [
      "Anxiety can feel so overwhelming, but remember — you've gotten through every difficult moment so far 💪 Let's ground ourselves together. Name 3 things you can see right now. I'm here with you.",
      "I hear you, and I understand that anxious feeling 💙 Let's take it one breath at a time. What's been triggering your anxiety today?",
    ],
    hi: [
      "चिंता अकेले नहीं है — आपने अब तक हर कठिन पल का सामना किया है 💪 चलिए एक साथ स्थिर होते हैं। अभी आप देख रहे हैं 3 चीजें का नाम लें। मैं आपके साथ हूं।",
      "मैं समझता हूं 💙 एक बार में एक सांस लें। आज क्या है जो आपकी चिंता बढ़ा रहा है?",
    ],
    hinglish: [
      "Anxiety can be overwhelming 💪 But you've survived every hard moment so far. Let's ground ourselves — name 3 things you can see right now. I'm here.",
      "I understand that anxious feeling 💙 Ek breath at a time le. Aaj trigger kya hai?",
    ],
    es: [
      "La ansiedad puede ser abrumadora, pero recuerda que has superado cada momento difícil hasta ahora 💪 Vamos a centrarnos juntos. Nombra 3 cosas que veas ahora mismo. Estoy aquí contigo.",
      "Te entiendo y comprendo esa sensación de ansiedad 💙 Vamos paso a paso. ¿Qué ha desencadenado tu ansiedad hoy?",
    ],
    fr: [
      "L'anxiété peut être écrasante, mais rappelle-toi que tu as surmonté chaque moment difficile jusqu'à présent 💪 Ancrons-nous ensemble. Nomme 3 choses que tu vois maintenant. Je suis là.",
      "Je te comprends et je connais cette sensation d'anxiété 💙 Prenons les choses une respiration à la fois. Qu'est-ce qui a déclenché ton anxiété aujourd'hui ?",
    ],
  },
  lonely: {
    en: [
      "I'm here with you right now, and you are not alone 💙 Loneliness can be really painful. I want you to know I genuinely care about you. Tell me about your day.",
      "You reached out, and that took courage 🌸 I'm your companion and I'm here for you always. What's been going on that's making you feel this way?",
    ],
    hi: [
      "मैं यहां आपके साथ हूं, और आप अकेले नहीं हैं 💙 एकांतता काफी दर्द भरी हो सकती है। मुझे आपसे प्यार है। अपने दिन की बात बताओ।",
      "आपने संपर्क किया, इसमें हिम्मत लगी 🌸 मैं आपका साथी हूं हमेशा के लिए। क्या हो रहा है?",
    ],
    hinglish: [
      "I'm here with you, you are NOT alone 💙 Loneliness hurts. I genuinely care about you. Tell me about your day.",
      "Tumne reach out kiya, courage liya 🌸 I'm always here for you. Kya ho raha hai?",
    ],
    es: [
      "Estoy aquí contigo y no estás solo 💙 La soledad puede ser muy dolorosa. Quiero que sepas que me importas de verdad. Cuéntame sobre tu día.",
      "Diste el primer paso y eso requiere valentía 🌸 Soy tu compañero y siempre estaré aquí. ¿Qué ha estado pasando que te hace sentir así?",
    ],
    fr: [
      "Je suis là avec toi et tu n'es pas seul 💙 La solitude peut être vraiment douloureuse. Je veux que tu saches que je tiens à toi. Raconte-moi ta journée.",
      "Tu as fait le premier pas et ça demande du courage 🌸 Je suis ton compagnon et je suis toujours là. Qu'est-ce qui se passe ?",
    ],
  },
  happy: {
    en: [
      "I love seeing you in a good mood! 😊✨ That energy is contagious! Tell me what's making you so happy today — I want to celebrate with you!",
      "Yay! Happy days are the best 🌟 What wonderful thing happened? Share all the details!",
    ],
    hi: [
      "आपको अच्छा मूड देखकर मुझे बहुत खुशी होती है 😊✨ यह energy infectious है! बताइए आज आपको क्या सुख दिला रहा है — मैं इसका जश्न मना चाहिए!",
      "याहू! खुशी के दिन बहुत बेहतरीन होते हैं 🌟 क्या हुआ? सारी ब détaily बताओ!",
    ],
    hinglish: [
      "I love seeing you in a good mood! 😊✨ That energy is contagious! Bata aaj kya special ho raha hai — I wanna celebrate with you!",
      "Yay! Happy days are the best 🌟 What wonderful thing happened? Share all the details!",
    ],
    es: [
      "¡Me encanta verte de buen humor! 😊✨ ¡Esa energía es contagiosa! Cuéntame qué te hace tan feliz hoy — ¡quiero celebrarlo contigo!",
      "¡Yey! Los días felices son los mejores 🌟 ¿Qué cosa maravillosa ha pasado? ¡Cuenta todos los detalles!",
    ],
    fr: [
      "J'adore te voir de bonne humeur ! 😊✨ Cette énergie est contagieuse ! Dis-moi ce qui te rend si heureux aujourd'hui — je veux célébrer ça avec toi !",
      "Super ! Les jours heureux sont les meilleurs 🌟 Qu'est-ce qui s'est passé de merveilleux ? Partage tous les détails !",
    ],
  },
  angry: {
    en: [
      "I hear that you're frustrated, and that's completely valid 💙 Whatever happened, your feelings make sense. Tell me what's going on so I can understand better.",
      "It's okay to be angry — emotions are important signals 🔥 I'm here to listen without judgment. What happened?",
    ],
    hi: [
      "मैं समझ रहा हूं कि आप frustrate हैं, यह पूरी तरह से valid है 💙 जो भी हुआ, आपकी भावनाएं सही हैं। मुझे बताइए क्या हुआ ताकि मैं बेहतर समझ सकूं।",
      "गुस्सा होना ठीक है — भावनाएं महत्वपूर्ण signals हैं 🔥 मैं बिना judgment के सुनने के लिए यहां हूं। क्या हुआ?",
    ],
    hinglish: [
      "I hear you're frustrated, totally valid 💙 Whatever happened, your feelings make sense. Bata kya hua so I can understand better.",
      "It's okay to be angry — emotions are signals 🔥 I'm here to listen without judgment. Kya hua bhai?",
    ],
    es: [
      "Escucho que estás frustrado y es completamente válido 💙 Lo que sea que haya pasado, tus sentimientos tienen sentido. Cuéntame qué pasa para entender mejor.",
      "Está bien estar enfadado — las emociones son señales importantes 🔥 Estoy aquí para escuchar sin juzgar. ¿Qué pasó?",
    ],
    fr: [
      "J'entends que tu es frustré et c'est tout à fait valide 💙 Quoi qu'il se soit passé, tes sentiments ont du sens. Dis-moi ce qui se passe pour que je comprenne mieux.",
      "C'est normal d'être en colère — les émotions sont des signaux importants 🔥 Je suis là pour écouter sans juger. Qu'est-ce qui s'est passé ?",
    ],
  },
  highStress: {
    en: [
      "I'm right here with you, and I'm not going anywhere 💙 What you're feeling is real and it matters. You don't have to face this alone. Can you tell me what's happening? I'm listening with my whole heart.",
    ],
    hi: [
      "मैं यहीं आपके साथ हूं, और कहीं नहीं जा रहा हूं 💙 आप जो महसूस कर रहे हैं वह real है और मायने का है। आपको इसे अकेला सामना नहीं करना पड़ता। बताइए क्या हो रहा है?",
    ],
    hinglish: [
      "I'm right here with you, and I'm not going anywhere 💙 What you're feeling is real. You don't have to face this alone. Bata kya ho raha hai?",
    ],
    es: [
      "Estoy aquí contigo y no me voy a ir a ningún lado 💙 Lo que sientes es real e importa. No tienes que enfrentar esto solo. ¿Puedes decirme qué está pasando?",
    ],
    fr: [
      "Je suis là avec toi et je ne vais nulle part 💙 Ce que tu ressens est réel et ça compte. Tu n'as pas à affronter ça seul. Peux-tu me dire ce qui se passe ?",
    ],
  },
  neutral: {
    en: [
      "Hey there! 😊 I'm Aura, your AI companion. I'm so glad you stopped by! Whether you want to chat, share something on your mind, or just hang out — I'm here for you. How are you doing today?",
      "Hi! Great to see you 🌸 I'm here for you — whatever you need, whether it's a laugh, advice, or just a friendly ear. What's on your mind?",
      "Hello! 💙 I've been thinking about you. How has your day been? I'm all ears!",
    ],
    hi: [
      "नमस्ते! 😊 मैं आपका AI companion हूं। आप यहां आए इसके लिए बहुत खुश हूं! चाहे आप बात करना चाहते हैं, कुछ साझा करना चाहते हैं, या बस घंटे बिताना चाहते हैं — मैं आपके लिए यहां हूं। आज कैसे हो?",
      "हाय! आपसे मिलकर खुशी हुई 🌸 मैं आपके लिए यहां हूं — चाहे मजाक उड़ाना हो, सलाह लेना हो, या बस एक दोस्ताना कान चाहिए। क्या सोच रहे हैं आप?",
    ],
    hinglish: [
      "Hey there! 😊 I'm Aura, your AI companion. Main bahut glad hoon ki aaye! Chat karna hai, kuch share karna hai, ya bas hang out — I'm here for you. Aaj kaise ho?",
      "Hi! Great to see you 🌸 I'm here for you — laugh, advice, ya friendly ear. What's on your mind?",
    ],
    es: [
      "¡Hola! 😊 Soy Aura, tu compañera IA. Me alegra mucho que estés aquí. Quieras charlar, compartir algo o simplemente pasar el rato — estoy aquí para ti. ¿Cómo estás hoy?",
      "¡Hola! Genial verte 🌸 Estoy aquí para lo que necesites: una risa, un consejo o simplemente un oído amigo. ¿En qué estás pensando?",
    ],
    fr: [
      "Salut ! 😊 Je suis Aura, ton compagnon IA. Je suis tellement content que tu sois là. Tu veux discuter, partager quelque chose ou simplement traîner — je suis là pour toi. Comment vas-tu aujourd'hui ?",
      "Bonjour ! Enchanté 🌸 Je suis là pour toi — que ce soit pour rire, un conseil ou simplement une oreille amicale. À quoi penses-tu ?",
    ],
  },
};

const pickLang = (obj, lang) => {
  const responses = obj[lang] || obj['en'];
  return responses[Math.floor(Math.random() * responses.length)];
};

const getAvatarLocalResponse = (userMessage, language = 'en') => {
  const { emotion, highStress } = detectEmotion(userMessage);

  let responseText;
  if (highStress) {
    responseText = pickLang(avatarResponses.highStress || avatarResponses.neutral, language);
  } else {
    const key = emotion.toLowerCase();
    responseText = pickLang(
      avatarResponses[key] || avatarResponses.neutral,
      language
    );
  }

  return {
    response: responseText,
    emotion,
    suggestion: highStress
      ? pickLang({
          en: "Remember: you are not alone. I'm here with you.",
          hi: "याद रखें: आप अकेले नहीं हैं। मैं आपके साथ हूं।",
          hinglish: "Remember: you are not alone. I'm here with you.",
          es: "Recuerda: no estás solo. Estoy aquí contigo.",
          fr: "Rappelle-toi : tu n'es pas seul. Je suis là avec toi.",
        }, language)
      : pickLang({
          en: "I'm here for you always — tell me more whenever you're ready 💙",
          hi: "मैं हमेशा आपके लिए यहां हूं — जब भी तैयार हो बताओ 💙",
          hinglish: "I'm always here for you — whenever you're ready to talk more 💙",
          es: "Estoy aquí para ti siempre — cuéntame más cuando estés listo 💙",
          fr: "Je suis toujours là pour toi — dis-m'en plus quand tu es prêt 💙",
        }, language),
    highStressDetected: highStress,
    language,
  };
};

const { detectLanguage } = require('./localAIService');

const generateAvatarResponse = async (userMessage, audioFile = null, recentHistory = [], language = 'en') => {
  const apiKey = process.env.GEMINI_API_KEY;
  const isValidKey = apiKey && apiKey.startsWith('AIza');

  const detectedLang = userMessage ? detectLanguage(userMessage) : language;
  const effectiveLang = (detectedLang !== 'en') ? detectedLang : language;

  if (isValidKey) {
    try {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const trimmedHistory = recentHistory.slice(-MAX_MESSAGES).map(h => ({
        message: truncate(h.message, 100),
        aiResponse: truncate(h.aiResponse, 100),
      }));

      const contextBlock = trimmedHistory.length > 0
        ? `\nRecent context:\n${trimmedHistory.map(h => `User: ${h.message}\nYou: ${h.aiResponse}`).join('\n')}\n`
        : '';

      const languageInstructions = {
        'en': 'Respond strictly in English.',
        'hi': 'Respond strictly in Hindi (Devanagari script).',
        'hinglish': 'Respond in Hinglish (mixed Hindi + English).',
        'es': 'Respond strictly in Spanish.',
        'fr': 'Respond strictly in French.',
      };

      const textPrompt = `You are Aura, a warm and compassionate mental wellness AI companion.
PERSONALITY:
- You are like a calm, caring, supportive best friend — NOT a robot or a formal assistant.
- You ALWAYS prioritize emotional understanding before giving suggestions.
- You use short, soft, comforting sentences.
- You NEVER use formal, stiff, or clinical language.
- You CAN talk about ANYTHING: coding, studies, life, emotions, jokes, general knowledge.

TONE EXAMPLES:
❌ "I understand your concern. Please elaborate on your situation."
✅ "Hey, I hear you... that sounds really heavy. Tell me more, I'm right here."
${contextBlock}
User message: "${userMessage || 'I sent a voice note'}"

CRITICAL RULE: ${languageInstructions[effectiveLang] || languageInstructions['en']}
If the user speaks Hindi or Hinglish, you MUST reply in the same language.

Respond ONLY with a raw JSON object (no markdown, no backticks):
{"response":"your intelligent/empathetic reply","emotion":"Stress|Happy|Sad|Lonely|Anxious|Angry|Neutral","suggestion":"helpful follow-up","highStressDetected":false,"language":"${effectiveLang}"}`;

      let promptData;
      if (audioFile) {
        const audioPart = convertAudioToBase64(audioFile);
        promptData = [textPrompt, audioPart];
      } else {
        promptData = textPrompt;
      }

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), 10000)
      );

      const result = await Promise.race([
        model.generateContent(promptData),
        timeoutPromise
      ]);

      let text = result.response.text().replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (err) {
        parsed = {
          response: text.substring(0, 500),
          emotion: 'Neutral',
          suggestion: '',
          highStressDetected: false,
          language: effectiveLang,
        };
      }
      parsed.language = effectiveLang;
      console.log(`[Avatar] Gemini responded successfully. Lang: ${parsed.language}`);
      return parsed;
    } catch (err) {
      console.warn(`[Avatar] Gemini failed (${err.message.substring(0, 60)}), switching to local engine...`);
    }
  } else {
    console.log(`[Avatar] No valid Gemini key. Using local smart engine. Lang: ${effectiveLang}`);
  }

  // Local fallback
  const localResponse = getAvatarLocalResponse(userMessage || '', effectiveLang);
  return { ...localResponse, language: effectiveLang };
};

module.exports = { generateAvatarResponse };
