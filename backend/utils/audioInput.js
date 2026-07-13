const { speechToText } = require('../services/sarvamService');

const getUploadedAudioFile = (req) => {
  if (req.file) return req.file;
  if (req.files?.audio?.[0]) return req.files.audio[0];
  if (req.files?.voice?.[0]) return req.files.voice[0];
  return null;
};

const getAudioBufferFromRequest = (req) => {
  const audioFile = getUploadedAudioFile(req);
  if (audioFile?.buffer) {
    return {
      buffer: audioFile.buffer,
      mimeType: audioFile.mimetype || 'audio/webm',
      source: 'upload',
    };
  }

  const audioBase64 = req.body?.audio;
  if (audioBase64) {
    const cleaned = String(audioBase64)
      .replace(/^data:audio\/[\w+.-]+;base64,/, '')
      .trim();
    return {
      buffer: Buffer.from(cleaned, 'base64'),
      mimeType: 'audio/webm',
      source: 'base64',
    };
  }

  return null;
};

const transcribeAudioInput = async (req, language = 'en') => {
  const audioInput = getAudioBufferFromRequest(req);
  if (!audioInput?.buffer?.length) {
    return '';
  }

  const transcript = await speechToText(
    audioInput.buffer,
    language,
    'transcribe',
    audioInput.mimeType
  );

  return transcript?.trim() || '';
};

module.exports = {
  getUploadedAudioFile,
  getAudioBufferFromRequest,
  transcribeAudioInput,
};
