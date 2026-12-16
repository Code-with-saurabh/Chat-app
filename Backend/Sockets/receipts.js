const Message = require("../models/messageSchema.models");
const Conversation = require("../models/conversationSchema.models");
const { emitToMembers } = require("./deliver");

const markSeen = async (io, conversation, userId) => {
    const result = await Message.updateMany(
        { conversationId: conversation._id, sender: { $ne: userId }, seenBy: { $ne: userId } },
        { $addToSet: { seenBy: userId, deliveredTo: userId } },
        { timestamps: false }
    );

    if (result.modifiedCount > 0) {
        emitToMembers(io, conversation, "messagesSeen", {
            conversationId: String(conversation._id),
            userId: String(userId),
        });
    }
};

const markDelivered = async (io, userId) => {
    const conversations = await Conversation.find({ members: userId }).select("members");

    await Promise.all(
        conversations.map(async (conversation) => {
            const result = await Message.updateMany(
                { conversationId: conversation._id, sender: { $ne: userId }, deliveredTo: { $ne: userId } },
                { $addToSet: { deliveredTo: userId } },
                { timestamps: false }
            );
            if (result.modifiedCount > 0) {
                emitToMembers(io, conversation, "messagesDelivered", {
                    conversationId: String(conversation._id),
                    userId: String(userId),
                });
            }
        })
    );
};

module.exports = { markSeen, markDelivered };
