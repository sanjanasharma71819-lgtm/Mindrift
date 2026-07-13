const convertAudioToBase64 = (audioFile) => {
  if (!audioFile || !audioFile.buffer) {
    throw new Error('Invalid audio file provided');
  }

  return {
    inlineData: {
      data: audioFile.buffer.toString('base64'),
      mimeType: audioFile.mimetype
    }
  };
};

module.exports = { convertAudioToBase64 };
