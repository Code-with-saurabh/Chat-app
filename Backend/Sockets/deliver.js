const Conversation = require("../models/conversationSchema.models");
const Notification = require("../models/notificationSchema.model");

const emitToMembers = (io, conversation, event, payload) => {
    io.to(conversation.members.map(String)).emit(event, payload);
};

const notify = async (io, receiverId, conversation, message, sender) => {
    const notification = await Notification.create({
        recipient: receiverId,
        sender: sender._id,
        conversationId: conversation._id,
        messageId: message._id,
        type: "message",
    });

    io.to(receiverId).emit("newNotification", {
        _id: notification._id,
        type: notification.type,
        conversationId: String(conversation._id),
        createdAt: notification.createdAt,
        isRead: false,
        sender: {
            _id: sender._id,
            Username: sender.Username,
            ProfileImage: sender.ProfileImage,
        },
        messageId: {
            _id: message._id,
            text: message.text,
            messageType: message.messageType,
        },
    });
};

const deliverMessage = async (io, conversation, message, sender) => {
    await Conversation.findByIdAndUpdate(conversation._id, { lastMessage: message._id });

    emitToMembers(io, conversation, "receiveMessage", message);

    const receivers = conversation.members.map(String).filter((id) => id !== String(sender._id));
    await Promise.all(receivers.map((id) => notify(io, id, conversation, message, sender)));
};

module.exports = { deliverMessage, emitToMembers };
