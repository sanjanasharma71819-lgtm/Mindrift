const express = require('express');
const router = express.Router();
const multer = require('multer');
const { check } = require('express-validator');
const { chatWithAi, chatWithVoice, clearChat } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/webm', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/x-aac', 'audio/flac', 'audio/x-flac', 'audio/opus'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid audio format. Allowed: wav, mp3, ogg, webm, mp4, m4a, aac, flac, opus'));
    }
  }
});

router.post(
  '/chat',
  protect,
  upload.single('audio'),
  [
    check('message').optional({ nullable: true, allowEmptyString: true }).isString(),
    validate
  ],
  chatWithAi
);

router.post(
  '/voice',
  protect,
  upload.single('audio'),
  chatWithVoice
);

router.post('/clear', protect, clearChat);

module.exports = router;
