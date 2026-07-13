const express = require('express');
const router = express.Router();
const multer = require('multer');
const { chatWithAvatar, voiceToAvatar, getAvatarHistory } = require('../controllers/avatarController');
const { protect } = require('../middleware/auth');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/webm', 'audio/mp4', 'audio/x-m4a'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid audio format. Allowed: wav, mp3, ogg, webm, mp4, m4a'));
    }
  }
});

router.post('/chat', protect, chatWithAvatar);

router.post('/voice', protect, upload.single('audio'), voiceToAvatar);

router.get('/history', protect, getAvatarHistory);

module.exports = router;
