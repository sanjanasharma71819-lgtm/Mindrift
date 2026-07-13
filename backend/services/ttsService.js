const { textToSpeech } = require('./sarvamService');

const generateSpeech = async (text, language = 'en') => {
  try {
    if (!text || text.trim().length === 0) {
      return null;
    }

    const audioBase64 = await textToSpeech(text, language);
    if (!audioBase64) {
      return null;
    }

    return {
      audio: audioBase64,
      audioBase64,
      audioUri: `data:audio/wav;base64,${audioBase64}`,
      mimeType: 'audio/wav',
      format: 'base64',
    };
  } catch (error) {
    console.error('TTS generation failed:', error.message);
    return null;
  }
};

module.exports = { generateSpeech };
