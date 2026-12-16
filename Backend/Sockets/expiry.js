const Message = require("../models/messageSchema.models");
const Conversation = require("../models/conversationSchema.models");
const Notification = require("../models/notificationSchema.model");
const { releaseMedia } = require("../Utilities/chat");
const { emitToMembers } = require("./deliver");

const SWEEP_MS = 10000;

const sweep = async (io) => {
    const expired = await Message.find({ expiresAt: { $ne: null, $lte: new Date() } }).limit(200);

    for (const message of expired) {
        await releaseMedia(message.media, message._id);
        await Promise.all([
            Message.deleteOne({ _id: message._id }),
            Notification.deleteMany({ messageId: message._id }),
        ]);
        const conversation = await Conversation.findById(message.conversationId).select("members");
        if (conversation) {
            emitToMembers(io, conversation, "messageRemoved", { messageId: String(message._id) });
        }
    }
};

const startExpirySweeper = (io) => {
    setInterval(() => sweep(io).catch(console.error), SWEEP_MS).unref();
};

module.exports = { startExpirySweeper };
