const Notification = require("../models/notificationSchema.model");
const ApiResponse = require("../Utilities/ApiResponse");
const asyncHandler = require("../Utilities/AsyncHandler");
const { isObjectId } = require("../Utilities/validators");
const { findMemberConversation } = require("../Utilities/membership");
const { markSeen } = require("../Sockets/receipts");

const getNotifications = asyncHandler(async (req, res) => {
    const recipient = req.user._id;

    const [notifications, unread] = await Promise.all([
        Notification.find({ recipient })
            .populate("sender", "Username ProfileImage")
            .populate("messageId", "text messageType isDeleted")
            .sort({ createdAt: -1 })
            .limit(50),
        Notification.find({ recipient, isRead: false }).select("conversationId"),
    ]);

    return res.status(200).json(
        new ApiResponse(200, { notifications, unread }, "Notifications fetched")
    );
});

const markNotificationsRead = asyncHandler(async (req, res) => {
    const filter = { recipient: req.user._id, isRead: false };
    const conversationId = String(req.body?.conversationId || "");

    if (isObjectId(conversationId)) filter.conversationId = conversationId;
    if (req.body?.system === true) filter.conversationId = null;

    await Notification.updateMany(filter, { $set: { isRead: true } });

    const conversation = await findMemberConversation(conversationId, req.user._id);
    if (conversation) await markSeen(req.app.get("io"), conversation, req.user._id);

    return res.status(200).json(new ApiResponse(200, null, "Notifications marked as read"));
});

module.exports = { getNotifications, markNotificationsRead };
