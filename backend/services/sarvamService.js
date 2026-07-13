const axios = require('axios');
const FormData = require('form-data');

const SARVAM_API_KEY = process.env.SARVAM_API_KEY;
const SARVAM_BASE_URL = process.env.SARVAM_BASE_URL || 'https://api.sarvam.ai';

const sarvamClient = axios.create({
  baseURL: SARVAM_BASE_URL,
  headers: {
    'api-subscription-key': SARVAM_API_KEY,
  },
});

const getLanguageCode = (lang) => {
  const map = {
    'en': 'en-IN',
    'hi': 'hi-IN',
    'hinglish': 'hi-IN',
    'bn': 'bn-IN',
    'kn': 'kn-IN',
    'ml': 'ml-IN',
    'mr': 'mr-IN',
    'od': 'od-IN',
    'pa': 'pa-IN',
    'ta': 'ta-IN',
    'te': 'te-IN',
    'gu': 'gu-IN',
  };
  return map[lang] || 'en-IN';
};

// @desc    Convert speech audio to text using Sarvam AI
// @param   {Buffer} audioBuffer - Raw audio bytes
// @param   {string} language - e.g., 'en', 'hi', 'hinglish'
// @param   {string} mode - 'transcribe' | 'translate' | 'verbatim' | 'translit' | 'codemix'
// @returns {string} Transcribed text
const speechToText = async (audioBuffer, language = 'en', mode = 'transcribe') => {
  try {
    if (!audioBuffer || audioBuffer.length === 0) {
      throw new Error('Empty audio buffer');
    }

    const form = new FormData();
    form.append('file', audioBuffer, {
      filename: `audio.${Date.now()}.webm`,
      contentType: 'audio/webm',
    });
    form.append('model', 'saaras:v3');
    form.append('mode', mode);
    form.append('language_code', getLanguageCode(language));

    const response = await sarvamClient.post('/speech-to-text', form, {
      headers: {
        ...form.getHeaders(),
        'api-subscription-key': SARVAM_API_KEY,
      },
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });

    return response.data?.transcript || '';
  } catch (error) {
    const message = error.response?.data?.error?.message || error.message;
    console.error('Sarvam STT error:', message);
    throw new Error(`Speech recognition failed: ${message}`);
  }
};

// @desc    Convert text to speech audio using Sarvam AI
// @param   {string} text - Text to synthesize
// @param   {string} language - e.g., 'en', 'hi', 'hinglish'
// @param   {string} speaker - Sarvam voice name (e.g., 'shubh', 'anushka', 'meera')
// @returns {string|null} Base64-encoded audio string, or null on failure
const textToSpeech = async (text, language = 'en', speaker = 'shubh') => {
  try {
    if (!text || text.trim().length === 0) {
      return null;
    }

    const truncated = text.substring(0, 2500);

    const response = await sarvamClient.post('/text-to-speech', {
      text: truncated,
      target_language_code: getLanguageCode(language),
      speaker: speaker || 'shubh',
      model: 'bulbul:v3',
      pace: 1.0,
    }, {
      headers: {
        'api-subscription-key': SARVAM_API_KEY,
        'Content-Type': 'application/json',
      },
    });

    const audios = response.data?.audios;
    if (!audios || !Array.isArray(audios) || audios.length === 0) {
      return null;
    }

    return audios.join('');
  } catch (error) {
    const message = error.response?.data?.error?.message || error.message;
    console.error('Sarvam TTS error:', message);
    return null;
  }
};

module.exports = {
  speechToText,
  textToSpeech,
  getLanguageCode,
};
