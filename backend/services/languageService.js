// ============================================================
// MINDRIFT — Language Detection Helper
// Pure regex-based, zero external dependencies, zero latency
// Supports: English, Hindi (Devanagari), Hinglish (Roman Hindi)
// ============================================================

/**
 * Detects the language of a given text string.
 * Priority: Devanagari script check → Hinglish keyword check → English
 * @param {string} text - The user's raw input
 * @returns {'en'|'hi'|'hinglish'} detected language code
 */
const detectLanguage = (text) => {
  if (!text || typeof text !== 'string') return 'en';
  const lower = text.toLowerCase().trim();

  // 1. Check for Devanagari script characters (pure Hindi)
  const devanagariRegex = /[\u0900-\u097F]/;
  if (devanagariRegex.test(text)) {
    // If it also has common English filler words, treat as Hinglish
    const englishFillers = /\b(the|and|is|are|was|were|i|you|me|my|we|can|please|help|what|how|why|ok|okay|hi|hello|yeah|yes|no)\b/;
    return englishFillers.test(lower) ? 'hinglish' : 'hi';
  }

  // 2. Check for Hinglish — Roman-script Hindi words
  const hinglishKeywords = [
    'kaise', 'kya', 'hai', 'hain', 'nahi', 'nahin', 'haan', 'bhai', 'dost', 'yaar',
    'karo', 'raho', 'thoda', 'jaldi', 'aaj', 'kal', 'bahut', 'bohot', 'accha', 'achha',
    'bura', 'pareshan', 'tension', 'mat', 'mujhe', 'tumhe', 'tujhe', 'hamara', 'tera',
    'mera', 'apna', 'sab', 'kuch', 'bhi', 'aur', 'par', 'lekin', 'kyunki', 'agar',
    'toh', 'theek', 'bilkul', 'zaroor', 'samjha', 'bolo', 'pyaar', 'dukhi', 'khush',
    'takleef', 'dar', 'abhi', 'koi', 'suno', 'batao', 'aao', 'jao', 'dekho', 'padh',
    'likho', 'rona', 'hans', 'udaas', 'thak', 'neend', 'khaana', 'pani', 'ghar',
    'kaam', 'school', 'college', 'pariksha', 'dost', 'parivar', 'zindagi', 'problem',
    'dimag', 'samajh', 'chal', 'chalo', 'baat', 'kab', 'kahan', 'kaun', 'kitna', 'lagta'
  ];

  const wordCount = hinglishKeywords.filter(kw => lower.includes(kw)).length;
  if (wordCount >= 1) return 'hinglish';

  // 3. Check for Spanish (simple safeguard)
  if (/[áéíóúñ¿¡]/.test(text)) return 'es';

  // 4. Default to English
  return 'en';
};

/**
 * Returns a language-aware friendly error/fallback message.
 * @param {string} lang - Language code
 * @param {'rate_limit'|'timeout'|'default'} type - Error type
 * @returns {string}
 */
const getFriendlyError = (lang, type = 'default') => {
  const messages = {
    rate_limit: {
      en: "Hey, just a sec — you're sending messages super fast! Give me a moment to breathe 😊",
      hi: "अरे, एक पल रुको — तुम बहुत तेज़ी से मैसेज भेज रहे हो! मुझे थोड़ा समय दो 😊",
      hinglish: "Ek second yaar — tu bohot fast message bhej raha hai! Thoda ruk 😊",
    },
    timeout: {
      en: "Hmm, I took a little too long to think 😅 Could you send that again?",
      hi: "हम्म, मुझे थोड़ा ज़्यादा समय लग गया 😅 क्या तुम फिर से भेज सकते हो?",
      hinglish: "Hmm, thoda zyada time lag gaya mujhe 😅 Ek baar phir bhejo?",
    },
    default: {
      en: "Oops, something small went wrong on my end. I'm still here for you — try again! 💙",
      hi: "उफ़, मेरी तरफ से कुछ छोटी सी गड़बड़ हो गई। मैं तुम्हारे लिए यहाँ हूँ — फिर से कोशिश करो! 💙",
      hinglish: "Oops, meri side pe kuch chhoti si problem aayi. Main yahan hoon — phir try karo! 💙",
    },
  };
  const msgBank = messages[type] || messages.default;
  return msgBank[lang] || msgBank.en;
};

module.exports = { detectLanguage, getFriendlyError };
