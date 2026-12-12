const Notification = require("../models/notificationSchema.model");
const ApiResponse = require("../Utilities/ApiResponse");
const asyncHandler = require("../Utilities/AsyncHandler");
const { isObjectId } = require("../Utilities/validators");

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

    await Notification.updateMany(filter, { $set: { isRead: true } });

    return res.status(200).json(new ApiResponse(200, null, "Notifications marked as read"));
});

module.exports = { getNotifications, markNotificationsRead };
