const Conversation = require("../models/conversationSchema.models");
const Notification = require("../models/notificationSchema.model");

// Sends a saved message and its notification to everyone else in the conversation.
// Every user has a socket room named after their id, so all open tabs get it.
const deliverMessage = async (io, conversation, message, sender) => {
    await Conversation.findByIdAndUpdate(conversation._id, { lastMessage: message._id });

    const receivers = conversation.members.filter(
        (member) => member.toString() !== sender._id.toString()
    );

    await Promise.all(receivers.map(async (receiverId) => {
        const room = receiverId.toString();
        io.to(room).emit("receiveMessage", message);

        const notification = await Notification.create({
            recipient: receiverId,
            sender: sender._id,
            conversationId: conversation._id,
            type: "message",
        });

        io.to(room).emit("newNotification", {
            _id: notification._id,
            type: notification.type,
            conversationId: conversation._id.toString(),
            createdAt: notification.createdAt,
            sender: {
                _id: sender._id,
                Username: sender.Username,
                ProfileImage: sender.ProfileImage,
            },
            messageType: message.messageType,
            text: message.text,
        });
    }));
};

module.exports = { deliverMessage };
