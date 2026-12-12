const Message = require("../models/messageSchema.models");
const { deliverMessage, emitToMembers } = require("./deliver");
const { createSocketLimiter } = require("./guard");
const { findMemberConversation } = require("../Utilities/membership");
const { removeStoredFile } = require("../Utilities/storage");
const { isObjectId, isValidText } = require("../Utilities/validators");

const findOwnMessage = async (messageId, userId) => {
    if (!isObjectId(messageId)) return null;
    const message = await Message.findOne({ _id: messageId, sender: userId, isDeleted: false });
    if (!message) return null;
    const conversation = await findMemberConversation(message.conversationId, userId);
    return conversation ? { message, conversation } : null;
};

module.exports = (io, socket) => {
    const allow = createSocketLimiter(30, 10000);

    const handle = (event, handler) => {
        socket.on(event, async (payload, ack) => {
            const reply = typeof ack === "function" ? ack : () => {};
            try {
                if (!allow()) return reply({ error: "You are sending too fast. Please wait a moment." });
                reply(await handler(payload || {}));
            } catch (error) {
                console.error(`${event} error:`, error);
                reply({ error: "Something went wrong" });
            }
        });
    };

    handle("sendMessage", async ({ conversationId, text }) => {
        if (!isValidText(text)) return { error: "Message is empty or too long" };

        const conversation = await findMemberConversation(conversationId, socket.user._id);
        if (!conversation) return { error: "Conversation not found" };

        const message = await Message.create({
            conversationId: conversation._id,
            sender: socket.user._id,
            text,
        });

        await deliverMessage(io, conversation, message, socket.user);
        return { message };
    });

    handle("editMessage", async ({ messageId, text }) => {
        if (!isValidText(text)) return { error: "Message is empty or too long" };

        const found = await findOwnMessage(messageId, socket.user._id);
        if (!found) return { error: "Message not found" };

        found.message.text = text;
        found.message.isEdited = true;
        await found.message.save();

        emitToMembers(io, found.conversation, "messageEdited", { messageId, text });
        return { ok: true };
    });

    handle("deleteMessage", async ({ messageId }) => {
        const found = await findOwnMessage(messageId, socket.user._id);
        if (!found) return { error: "Message not found" };

        await removeStoredFile(found.message.media);

        found.message.isDeleted = true;
        found.message.text = "This message was deleted";
        found.message.media = null;
        await found.message.save();

        emitToMembers(io, found.conversation, "messageDeleted", { messageId });
        return { ok: true };
    });
};
