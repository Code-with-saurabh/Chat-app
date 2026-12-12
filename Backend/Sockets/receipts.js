const Message = require("../models/messageSchema.models");
const { emitToMembers } = require("./deliver");

const markSeen = async (io, conversation, userId) => {
    const result = await Message.updateMany(
        { conversationId: conversation._id, sender: { $ne: userId }, seenBy: { $ne: userId } },
        { $addToSet: { seenBy: userId } },
        { timestamps: false }
    );

    if (result.modifiedCount > 0) {
        emitToMembers(io, conversation, "messagesSeen", {
            conversationId: String(conversation._id),
            userId: String(userId),
        });
    }
};

module.exports = { markSeen };
