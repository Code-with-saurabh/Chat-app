const Message = require("../models/messageSchema.models");
const ChatSetting = require("../models/chatSettingSchema.models");
const { removeStoredFile } = require("./storage");

const REPLY_FIELDS = { path: "replyTo", select: "text sender messageType isDeleted" };

const notExpired = () => ({ $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] });

const visibleFilter = (conversationId, userId, clearedAt) => ({
    conversationId,
    deletedFor: { $ne: userId },
    ...(clearedAt ? { createdAt: { $gt: clearedAt } } : {}),
    ...notExpired(),
});

const getClearedAt = async (conversationId, userId) => {
    const setting = await ChatSetting.findOne({ user: userId, conversation: conversationId }).select("clearedAt");
    return setting?.clearedAt || null;
};

const latestVisible = async (conversationId, userId) =>
    Message.findOne(visibleFilter(conversationId, userId, await getClearedAt(conversationId, userId)))
        .sort({ createdAt: -1 })
        .select("text sender createdAt messageType isDeleted");

const toClientMessage = (message, userId) => {
    const { starredBy = [], deletedFor, ...data } = message.toObject();
    data.isStarred = Boolean(userId) && starredBy.some((id) => String(id) === String(userId));
    return data;
};

const expiryFor = (conversation) =>
    conversation.disappearingSeconds > 0
        ? new Date(Date.now() + conversation.disappearingSeconds * 1000)
        : null;

// Forwarded copies share one file, so delete it only when nothing else points at it.
const releaseMedia = async (url, exceptMessageId) => {
    if (!url) return;
    const stillUsed = await Message.exists({ media: url, _id: { $ne: exceptMessageId } });
    if (!stillUsed) await removeStoredFile(url);
};

const isAdmin = (conversation, userId) => conversation.admins.some((id) => String(id) === String(userId));

const canEditGroup = (conversation, userId) =>
    !conversation.isGroup || conversation.editPermission === "all" || isAdmin(conversation, userId);

module.exports = {
    REPLY_FIELDS,
    visibleFilter,
    getClearedAt,
    latestVisible,
    toClientMessage,
    expiryFor,
    releaseMedia,
    isAdmin,
    canEditGroup,
};
