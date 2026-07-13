const { generateSpeech } = require('../services/ttsService');

const prepareSpeechText = (text) => {
  if (!text) return '';
  return text
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const attachVoiceResponse = async (payload, text, language = 'en', { required = false } = {}) => {
  const speechText = prepareSpeechText(text);
  if (!speechText) {
    if (required) {
      payload.hasVoiceResponse = false;
      payload.voiceError = 'No text available for voice synthesis';
    }
    return payload;
  }

  try {
    const audioData = await generateSpeech(speechText, language);
    if (audioData) {
      payload.audio = audioData.audio;
      payload.audioBase64 = audioData.audioBase64;
      payload.audioUri = audioData.audioUri;
      payload.audioMimeType = audioData.mimeType;
      payload.hasVoiceResponse = true;
    } else if (required) {
      payload.hasVoiceResponse = false;
      payload.voiceError = 'Voice synthesis failed. Check SARVAM_API_KEY configuration.';
      console.error('TTS returned no audio for language:', language);
    }
  } catch (error) {
    console.error('Voice response attachment failed:', error.message);
    if (required) {
      payload.hasVoiceResponse = false;
      payload.voiceError = error.message;
    }
  }

  return payload;
};

module.exports = { attachVoiceResponse, prepareSpeechText };
