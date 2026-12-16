const express = require("express");
const router = express.Router();

const chat = require("../Controller/chat.controller");
const { avatarUpload } = require("../Middleware/MediaUpload.middleware");
const { uploadLimiter } = require("../Middleware/RateLimit.middleware");
const verifyFileSignature = require("../Middleware/FileSignature.middleware");
const verifyJWT = require("../Middleware/Auth.middleware");

router.use(verifyJWT);

router.get("/settings", chat.getSettings);
router.get("/starred", chat.getStarred);
router.put("/preferences", chat.updatePreferences);
router.put("/status", chat.updateStatus);
router.put("/:conversationId/settings", chat.updateSetting);
router.post("/:conversationId/wallpaper", uploadLimiter, avatarUpload.single("file"), verifyFileSignature, chat.uploadWallpaper);
router.post("/:conversationId/clear", chat.clearChat);
router.put("/:conversationId/disappearing", chat.setDisappearing);

module.exports = router;
