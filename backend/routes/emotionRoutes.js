const express = require("express");
const router = express.Router();

const { detectEmotion } = require("../controllers/emotionController");
const { protect } = require("../middleware/auth");

router.post("/detect", protect, detectEmotion);

module.exports = router;