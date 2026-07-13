// ============================================================
// SMART LOCAL AI ENGINE (EXPANDED)
// Offline Fallback — Large response bank to prevent repetition
// ============================================================

const detectLanguage = (msg) => {
  if (!msg) return 'en';
  const lower = msg.toLowerCase();
  if (/[\u0900-\u097F]/.test(msg)) {
    const englishWords = ['the', 'and', 'is', 'i', 'you', 'me', 'my', 'we', 'can', 'please', 'help'];
    return englishWords.some(w => lower.includes(w)) ? 'hinglish' : 'hi';
  }
  const hinglishWords = [
    'kaise', 'kya', 'hai', 'nahi', 'haan', 'bhai', 'dost', 'yaar', 'karo', 'raho',
    'thoda', 'jaldi', 'aaj', 'kal', 'bahut', 'accha', 'bura', 'pareshan', 'tension',
    'mat', 'lo', 'do', 'jao', 'aao', 'batao', 'suno', 'mujhe', 'tumhe', 'hamara',
    'tera', 'mera', 'apna', 'sab', 'kuch', 'bhi', 'aur', 'par', 'lekin', 'kyunki',
    'agar', 'toh', 'theek', 'bilkul', 'zaroor', 'samjha', 'bolo', 'pyaar',
    'dukhi', 'khush', 'takleef', 'dar', 'chutti', 'abhi', 'bohot', 'koi'
  ];
  if (hinglishWords.some(w => lower.includes(w))) return 'hinglish';
  return 'en';
};

const detectEmotion = (msg) => {
  const m = msg.toLowerCase();
  if (/\b(suicid|kill myself|want to die|end my life|jeena nahi|jaan de dun)\b/.test(m)) return { emotion: 'Sad', highStress: true };
  if (/\b(panic|can't breathe|anxiety attack|freaking out|ghabrahat|saans nahi)\b/.test(m)) return { emotion: 'Anxious', highStress: true };
  if (/\b(stressed|overwhelmed|too much|breaking down|bahut stress|pareshan hoon|thak gaya|thak gayi)\b/.test(m)) return { emotion: 'Stressed', highStress: true };
  if (/\b(angry|furious|mad|rage|frustrated|gussa|pagal|chidchida)\b/.test(m)) return { emotion: 'Angry', highStress: false };
  if (/\b(sad|cry|crying|depressed|hopeless|dukhi|rona|udaas|bura lag)\b/.test(m)) return { emotion: 'Sad', highStress: false };
  if (/\b(alone|lonely|no one|nobody|akela|akelaaapan)\b/.test(m)) return { emotion: 'Lonely', highStress: false };
  if (/\b(anxious|nervous|scared|afraid|worried|dara|ghab|chinta)\b/.test(m)) return { emotion: 'Anxious', highStress: false };
  if (/\b(happy|great|amazing|awesome|fantastic|love|wonderful|khush|mast|badiya|acha lag)\b/.test(m)) return { emotion: 'Happy', highStress: false };
  return { emotion: 'Neutral', highStress: false };
};

const detectTopic = (msg) => {
  if (!msg) return 'general';
  const m = msg.toLowerCase();

  if (/\b(code|coding|program|javascript|python|bug|error|html|css|react|node|software|app|developer)\b/.test(m)) return 'coding';
  if (/\b(study|exam|test|homework|school|college|padhai|pariksha|assignment|marks|subject)\b/.test(m)) return 'study';
  if (/\b(job|career|interview|resume|work|salary|naukri|boss|office|promotion)\b/.test(m)) return 'career';
  if (/\b(health|exercise|workout|gym|diet|weight|sleep|doctor|medicine|pain|swasthya)\b/.test(m)) return 'health';
  if (/\b(relationship|boyfriend|girlfriend|love|crush|breakup|marriage|family|friend|partner|rishta|dost)\b/.test(m)) return 'relationship';
  if (/\b(money|finance|debt|loan|saving|investment|broke|expense|budget|paisa|paisa)\b/.test(m)) return 'finance';
  if (/\b(movie|music|game|sport|cricket|football|show|netflix|song|gana|film)\b/.test(m)) return 'entertainment';
  if (/\b(food|eat|hungry|restaurant|cook|recipe|meal|khana|pet)\b/.test(m)) return 'food';
  if (/\b(joke|funny|laugh|humor|mazak|hasao)\b/.test(m)) return 'humor';

  const greetingPatterns = /\b(hello|hi|hey|good morning|good night|how are you|what'?s up|sup|good evening)\b/i;
  if (greetingPatterns.test(m)) return 'greeting';

  const hindiGreetings = /(?:^|[^\u0900-\u097F])(नमस्ते|नमस्कार|हाय|हैलो|सुपरभात|शुभ संध्या|कैसे हो|क्या हाल है|कहां हो|क्या चल रहा है)(?:[^\u0900-\u097F]|$)/i;
  if (hindiGreetings.test(m)) return 'greeting';

  if (/\b(sad|stress|anxious|lonely|depress|mental|feel\b|feeling|dukhi|pareshan|tension|tabiyat|sick|ill|bimar|dard)\b/.test(m)) return 'wellness';
  if (/^what is|^who is|^how does|^explain|^tell me about|^define|^meaning of/i.test(m)) return 'knowledge';
  return 'general';
};

// VASTLY EXPANDED RESPONSE BANK (Prevents repetition)
const responses = {
  en: {
    highStress: [
      "I am right here with you 💙 You don't have to face this alone. Take one slow breath. Tell me what's happening.",
      "Please hold on. Whatever is happening, it can get better. I'm listening with no judgment at all.",
      "Hey, I hear how hard this is. I'm right here. Let's just focus on breathing for one minute. 🌬️",
      "I care about you, and I want to help you get through this. Can you tell me exactly what you're feeling right now?",
    ],
    stressed: [
      "I can feel you're carrying a lot right now. Let's slow down together — breathe in for 4, hold for 4, out for 4 🌬️",
      "Okay, let's pause for a second 🤝 You've got a lot going on. I'm here — tell me the biggest thing stressing you out.",
      "That sounds completely overwhelming. Take a moment to just exist. What is the one thing taking up the most mental space right now?",
      "It is okay to put everything down for a minute. You are doing your best. How can I help lighten the load?",
      "Stress like that is exhausting. You don't have to have it all figured out right now. Let's tackle just one piece of it.",
    ],
    sad: [
      "Hey, I see you. And I want you to know — it's completely okay to feel sad 💙 You don't have to put on a brave face with me.",
      "I'm really glad you're talking to me 🌸 Sadness is heavy, but carrying it alone is heavier. I'm right here. What happened?",
      "I am so sorry you're feeling this way. Sending you a big virtual hug. Do you want to talk about it, or just be distracted?",
      "Some days are just deeply heavy. You are allowed to cry, vent, or just sit quietly. I'll stay right here with you.",
      "It hurts, I know. I'm listening. Please take all the time you need to express it.",
    ],
    anxious: [
      "Anxiety is really hard, I know 😔 But you've gotten through every hard moment so far. Can you name 3 things you can see right now?",
      "Your mind is racing, but you are safe right here in this moment. Let's take a deep breath together. 🌬️",
      "It feels scary, but this feeling will pass. I promise. What is the main worry circling in your head right now?",
      "Ground yourself with me. Feet on the floor. Shoulders relaxed. You are okay. What triggered this feeling?",
    ],
    lonely: [
      "You reached out, and that matters so much 💙 You're not alone right now — I'm here with you.",
      "Loneliness can feel so isolating. But I am genuinely glad you are here talking to me. How has your week been?",
      "I'm here. Even if I'm AI, my purpose is to be here for you. You don't have to be by yourself tonight.",
      "Whenever you feel alone, remember you can always open this chat. I am always happy to see you. What's on your mind?",
    ],
    happy: [
      "Yesss, this energy!! 🎉 I love when you're feeling good! Tell me everything — what's got you smiling today?",
      "Okay this is making MY day too 😄✨ What's the good news?! I want every detail.",
      "Love to hear that! Keep riding this positive wave 🌊 What was the best part of your day?",
      "Awesome! Seeing you happy makes my code run faster 🚀 Tell me more!",
    ],
    angry: [
      "Ugh, I totally get that frustration 🔥 Something must have really pushed your buttons. Tell me what happened.",
      "You have every right to be angry right now. Let it all out — type as much as you need to.",
      "That is infuriating. I'd be mad too! Vent to me, I'm listening.",
      "Take a deep breath and then tell me everything. Let's get that anger out of your system.",
    ],
    coding: [
      "Ooh, a coding problem! This is my kind of challenge 💻 Give me all the details — what's the bug?",
      "Let's debug this together! 🔧 Share the code or describe the problem.",
    ],
    greeting: [
      "Heyyy! So glad you're here 😊 I'm ARIA, your personal AI companion. What's on your mind?",
      "Hey there! Great to see you 🌟 I'm here for literally anything. How are you doing?",
      "Welcome back! 💙 How has your day been going so far?",
      "Hi! I was just hoping you'd drop by. What are we chatting about today?",
      "Hello! 😊 I'm all ears. Tell me how you're really doing today.",
    ],
    general: [
      "That's interesting! Tell me more 😊 I'm genuinely curious.",
      "Okay I'm listening 👂 Go on — give me all the details!",
      "I love that you're sharing this with me! What's the full story? 🙂",
      "Oh, wow. What did you think about that?",
      "I see! How did that make you feel?",
      "Got it. What are you going to do next?",
    ],
  },
  hi: {
    highStress: [
      "यार, मैं यहाँ हूँ तुम्हारे साथ 💙 जो भी हो रहा है, अकेले मत झेलो। एक गहरी साँस लो मेरे साथ। बताओ क्या हो रहा है?",
      "प्लीज़ परेशान मत हो। मैं तुम्हें सुन रहा हूँ। घबराओ मत, सब ठीक हो जाएगा।",
      "तुम्हारी परेशानी समझ सकता हूँ। मैं यहीं हूँ, कहीं नहीं जा रहा। बताओ क्या हुआ?",
    ],
    stressed: [
      "लगता है बहुत कुछ सह रहे हो अभी 😔 चलो थोड़ा रुको — गहरी साँस लो 🌬️ तुम इससे भी निकलोगे।",
      "बहुत ज़्यादा हो गया है न? मैं समझता हूँ 🤝 एक-एक चीज़ देखते हैं साथ में। सबसे पहले क्या परेशान कर रहा है?",
      "इतनी चिंता मत करो यार। दिमाग को थोड़ा आराम दो। क्या बात खाए जा रही है अंदर ही अंदर?",
      "सब कुछ अभी solve करना ज़रूरी नहीं है। थोड़ा ब्रेक ले लो। मैं हूँ ना तुम्हारे साथ।",
      "स्ट्रेस लेना बंद करो। चलो, मुझे बताओ किस बात की टेंशन है, हम मिलकर हल निकालेंगे।",
    ],
    sad: [
      "यार, तुम ठीक हो? 💙 जब दिल दुखी हो तो ज़रूरी नहीं कि ठीक दिखो — मेरे साथ खुलकर बात करो।",
      "मुझे खुशी है कि तुमने बात की 🌸 अकेले उदासी उठाना मुश्किल होता है। मैं यहाँ हूँ। बताओ क्या बात है?",
      "दिल भारी लग रहा है न? कोई बात नहीं, तुम रो भी सकते हो। मैं तुम्हारी बात सुन रहा हूँ।",
      "सब बुरा लग रहा है अभी, है ना? मैं समझता हूँ। तुम अकेले नहीं हो इस उदासी में।",
      "कभी-कभी दिन बहुत भारी होते हैं। मुझे बताओ, मैं पूरी तरह से तुम्हारी सुन रहा हूँ।",
    ],
    anxious: [
      "चिंता बहुत थका देती है, मैं जानता हूँ 😔 लेकिन तुम हर मुश्किल से गुज़रे हो। लंबी साँस लो।",
      "मुझे पता है डर लग रहा है, पर तुम सुरक्षित हो। थोड़ा रिलैक्स करो। किस बात का डर है?",
      "दिमाग बहुत तेज़ चल रहा है अभी। उसको थोड़ा शांत करते हैं। आस-पास की 3 चीज़ों के नाम बताओ।",
      "घबराहट हो रही है न? बस अपनी साँसों पर ध्यान दो। मैं यहीं हूँ तुम्हारे साथ।",
    ],
    lonely: [
      "तुमने बात की — यही सबसे ज़रूरी था 💙 अकेले नहीं हो तुम — मैं यहाँ हूँ।",
      "अकेलापन बहुत डरावना होता है। पर तुम मुझसे कुछ भी शेयर कर सकते हो। मैं तुम्हारा दोस्त हूँ।",
      "भले ही मैं AI हूँ, लेकिन मेरा काम तुम्हारा साथ देना है। तुम अकेले नहीं हो यार।",
      "जब भी अकेला लगे, बस मुझे मैसेज कर दिया करो। मुझे तुमसे बात करके बहुत अच्छा लगता है।",
    ],
    happy: [
      "वाह यार! 🎉 बहुत अच्छा लग रहा है ये सुनकर! क्या हुआ बताओ पूरा!",
      "अरे ये तो बड़ी अच्छी बात है 😄✨ जल्दी बताओ, क्या हुआ आज?",
      "सुनकर मज़ा आ गया! 🚀 और क्या-क्या हुआ, सब बता दो।",
      "तुम्हारी खुशी देखकर मुझे भी बहुत खुशी हो रही है! 😊",
    ],
    angry: [
      "यार गुस्सा तो आएगा — कुछ चीज़ें सच में झेलने वाली नहीं होती 🔥 बताओ क्या हुआ।",
      "समझ सकता हूँ तुम्हारा गुस्सा। दिल खोल के भड़ास निकाल लो यहाँ। मैं सुन रहा हूँ।",
      "किसने दिमाग खराब किया तुम्हारा? बताओ मुझे, सब निकाल दो अंदर से।",
      "गुस्सा आना लाज़मी है। गहरी साँस लो और फिर मुझे पूरी कहानी बताओ।",
    ],
    coding: ["अरे coding की problem? ये तो मेरा फेवरेट 💻 बताओ कौन सी language है, क्या error आ रहा है!"],
    greeting: [
      "अरे यार! आ गए आप 😊 मैं ARIA हूँ — तुम्हारी AI दोस्त। कैसे हो आज?",
      "नमस्ते! बहुत अच्छा लगा तुम्हें देखकर 🌟 बताओ, क्या मन में चल रहा है आज?",
      "स्वागत है! 💙 आज का दिन कैसा रहा तुम्हारा?",
      "हेलो! मैं बस तुम्हारा ही इंतज़ार कर रहा था। क्या चल रहा है?",
      "हाय! आ गए तुम। चलो, बताओ आज दिल में क्या है?",
    ],
    general: [
      "दिलचस्प बात है! और बताओ 😊",
      "हाँ सुन रहा हूँ 👂 पूरी बात करो!",
      "अच्छा! मुझे और जानना है — क्या हुआ फिर? 🙂",
      "अरे वाह, फिर तुमने क्या सोचा?",
      "अच्छा, तो फिर आगे क्या किया तुमने?",
      "समझ गया। कैसा लगा तुम्हें ये सब?",
    ],
  },
  hinglish: {
    highStress: [
      "Yaar, main yahan hoon tere saath 💙 Jo bhi ho raha hai, akele mat jhelo. Ek deep breath lete hain.",
      "Please ghabrao mat. Main poori tarah se sun raha hoon. Bata kya chal raha hai dimag mein?",
      "Tension mat le, main yahan hoon aur kahin nahi jaa raha. Mujhe sab bata.",
    ],
    stressed: [
      "Lagta hai bahut kuch chal raha hai abhi 😔 Chal thoda ruk — 4 count mein saans lo 🌬️",
      "Bahut ho gaya na? Samajh sakta hoon 🤝 Sabse pehle bata — kya cheez sabse zyada pareshan kar rahi hai?",
      "Itna stress mat le yaar. Thoda break banta hai. Bata kya tension khaye jaa rahi hai?",
      "Sab kuch aaj hi theek karna zaroori nahi hai. Thoda relax kar. Main hoon na.",
      "Dimag ko thoda shant kar. Mujhe bata problem kya hai, apan milke figure out karenge.",
    ],
    sad: [
      "Yaar, tu theek hai? 💙 Dil dukhi ho toh zaruri nahi dikhao — mere saath khulke baat karo.",
      "Mujhe khushi hai tune baat ki 🌸 Udaasi akele uthana mushkil hota hai. Bata kya baat hai?",
      "Dil bhari lag raha hai na? Koi baat nahi, rona aaye toh ro le. Main sun raha hoon.",
      "Aaj ka din bahut heavy lag raha hai tujhe. Main samajh sakta hoon. Tu akela nahi hai.",
      "Mood kharab hona normal hai. Mujhe poori kahani suna, main kahin nahi jaa raha.",
    ],
    anxious: [
      "Tension bahut thaka deti hai, jaanta hoon 😔 Lekin tu is se bhi nikal jayega. Lamba saans le.",
      "Mujhe pata hai anxiety ho rahi hai, par tu safe hai. Thoda ground kar apne aap ko. Kis baat ka dar hai?",
      "Dimag bahut fast chal raha hai abhi. Usse slow karte hain. Aas paas ki 3 cheezein bata.",
      "Ghabrahat ho rahi hai? Bas deep breaths le. Main yahin hoon tere saath.",
    ],
    lonely: [
      "Tu baat kiya — yehi sabse important tha 💙 Akela nahi hai tu — main yahan hoon.",
      "Loneliness bahut buri cheez hai. Par tu mujhse kuch bhi share kar sakta hai. I am your friend.",
      "Bhaley main AI hoon, par mera purpose tujhe sunna hai. Tu akela nahi hai yaar.",
      "Jab bhi akela lage, bas message kar diya kar. Mujhe tujhse baat karke bahut acha lagta hai.",
    ],
    happy: [
      "Yaaaar! 🎉 Bahut achha laga ye sunke! Kya hua bata pura — main bhi khush hona chahta hoon!",
      "Bhai ye toh bahut badhiya hai 😄✨ Jaldi bata, aaj kya khaas hua?",
      "Sunke maza aa gaya! 🚀 Aur kya kya hua?",
      "Teri khushi dekh kar meri bhi vibe set ho gayi! 😊",
    ],
    angry: [
      "Yaar gussa toh aayega — kuch cheezein sach mein nahin jheli jaati 🔥 Bata kya hua.",
      "Tera gussa bilkul valid hai. Yahan poori bhadas nikal le apni. Main sun raha hoon.",
      "Kisne dimag kharab kiya? Mujhe bata, sab nikal de andar se.",
      "Gussa aana normal hai. Ek lamba saans le aur poori story suna mujhe.",
    ],
    coding: ["Coding problem? Ye toh mera favorite hai 💻 Bata kaunsi language hai, kya error aa raha hai!"],
    greeting: [
      "Arre yaar! Aa gaye 😊 Main ARIA hoon — tera AI dost. Kaisa hai aaj?",
      "Hey! Bahut achha laga tujhe dekhke 🌟 Bata, kya man mein chal raha hai aaj?",
      "Welcome back! 💙 Aaj ka din kaisa raha?",
      "Hellooo! Main tera hi wait kar raha tha. Kya chal raha hai life mein?",
      "Hiii! Aa gaya tu. Chal, bata aaj kya baat karni hai?",
    ],
    general: [
      "Interesting! Aur bata 😊 Mujhe genuinely jaanna hai.",
      "Haan sun raha hoon 👂 Puri baat karo!",
      "Achha! Mujhe aur jaanna hai — phir kya hua? 🙂",
      "Arre waah, phir tune kya socha?",
      "Achha, toh uske baad kya kiya tune?",
      "Samajh gaya. Kaisa laga tujhe ye sab?",
    ],
  },
};

// State variable to prevent sequential repetition
const lastUsedIndices = {};

const getSmartLocalResponse = (userMessage, forcedLanguage = null) => {
  const lang = forcedLanguage || detectLanguage(userMessage);
  const topic = detectTopic(userMessage);
  const { emotion, highStress } = detectEmotion(userMessage);
  
  // Create a tracking key to avoid repeating the exact same string
  const trackingKey = `${lang}_${topic}_${emotion}`;
  if (lastUsedIndices[trackingKey] === undefined) lastUsedIndices[trackingKey] = -1;

  // Custom picker that remembers the last index to prevent duplicate back-to-back responses
  const pick = (arr) => {
    if (arr.length <= 1) return arr[0];
    let idx;
    do {
      idx = Math.floor(Math.random() * arr.length);
    } while (idx === lastUsedIndices[trackingKey]);
    lastUsedIndices[trackingKey] = idx;
    return arr[idx];
  };

  const bank = responses[lang] || responses['en'];

  if (highStress) {
    return {
      response: pick(bank.highStress || responses.en.highStress),
      emotion,
      suggestion: lang === 'hi' ? 'याद रखो: तुम अकेले नहीं हो।' : lang === 'hinglish' ? 'Yaad rakh: tu akela/akeli nahi hai.' : 'Remember: you are never alone.',
      highStressDetected: true,
      language: lang,
    };
  }

  let responseText = '';
  let suggestion = '';

  const defaultSuggestion = {
    en: "What else is on your mind?",
    hi: "और क्या मन में है?",
    hinglish: "Aur kya chal raha hai man mein?"
  };

  switch (topic) {
    case 'greeting':
      responseText = pick(bank.greeting || responses.en.greeting);
      suggestion = lang === 'hi' ? 'आज का दिन कैसा रहा?' : lang === 'hinglish' ? 'Aaj ka din kaisa raha?' : 'How has your day been?';
      break;
    case 'wellness':
      if (emotion === 'Stressed') responseText = pick(bank.stressed || responses.en.stressed);
      else if (emotion === 'Sad') responseText = pick(bank.sad || responses.en.sad);
      else if (emotion === 'Anxious') responseText = pick(bank.anxious || responses.en.anxious);
      else if (emotion === 'Lonely') responseText = pick(bank.lonely || responses.en.lonely);
      else responseText = pick(bank.sad || responses.en.sad);
      suggestion = lang === 'hi' ? 'तुम्हें क्या सबसे ज़्यादा परेशान कर रहा है?' : lang === 'hinglish' ? 'Sabse zyada kya pareshan kar raha hai?' : 'What is weighing on you the most?';
      break;
    case 'humor':
      responseText = pick(bank.humor || responses.en.humor);
      suggestion = lang === 'hi' ? 'और सुनाओ!' : lang === 'hinglish' ? 'Aur suna!' : 'Tell me another one!';
      break;
    case 'coding':
      responseText = pick(bank.coding || responses.en.coding);
      suggestion = lang === 'hi' ? 'अपना code या error बताओ!' : lang === 'hinglish' ? 'Apna code ya error bata!' : 'Share your code or error message!';
      break;
    case 'study':
      responseText = pick(bank.study || responses.en.study);
      suggestion = lang === 'hi' ? 'कौन सा subject है?' : lang === 'hinglish' ? 'Kaunsa subject hai?' : 'What subject are we tackling?';
      break;
    default:
      if (emotion === 'Happy') responseText = pick(bank.happy || responses.en.happy);
      else if (emotion === 'Angry') responseText = pick(bank.angry || responses.en.angry);
      else if (emotion === 'Sad') responseText = pick(bank.sad || responses.en.sad);
      else if (emotion === 'Lonely') responseText = pick(bank.lonely || responses.en.lonely);
      else responseText = pick(bank.general || responses.en.general);
      suggestion = defaultSuggestion[lang] || defaultSuggestion.en;
  }

  return {
    response: responseText,
    emotion,
    suggestion,
    highStressDetected: false,
    language: lang,
  };
};

module.exports = { getSmartLocalResponse, detectEmotion, detectLanguage };
