const express = require("express");
const router = express.Router();

const {
    createOrGetConversation,
    getMessagesByConversation,
    searchMessages,
} = require("../Controller/conversation.controller");
const { getNotifications, markNotificationsRead } = require("../Controller/notification.controller");
const { sendMediaMessage } = require("../Controller/media.controller");
const { mediaUpload } = require("../Middleware/MediaUpload.middleware");
const { uploadLimiter, searchLimiter } = require("../Middleware/RateLimit.middleware");
const verifyFileSignature = require("../Middleware/FileSignature.middleware");
const verifyJWT = require("../Middleware/Auth.middleware");

router.post("/conversation", verifyJWT, createOrGetConversation);
router.get("/conversation/:conversationId", verifyJWT, getMessagesByConversation);
router.get("/search/:conversationId", verifyJWT, searchLimiter, searchMessages);
router.post("/media/:conversationId", verifyJWT, uploadLimiter, mediaUpload.single("file"), verifyFileSignature, sendMediaMessage);
router.get("/notifications", verifyJWT, getNotifications);
router.put("/notifications/read", verifyJWT, markNotificationsRead);

module.exports = router;
