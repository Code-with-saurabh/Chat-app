const Message = require("../models/messageSchema.models");
const Conversation = require("../models/conversationSchema.models");
const User = require("../models/userSchema.models");
const { deliverMessage, emitToMembers, findMentions } = require("./deliver");
const { createSocketLimiter } = require("./guard");
const { isConversationBlocked } = require("../Utilities/blocks");
const { findMemberConversation } = require("../Utilities/membership");
const { isObjectId, isValidText } = require("../Utilities/validators");
const { expiryFor, releaseMedia, toClientMessage, visibleFilter, getClearedAt } = require("../Utilities/chat");

const MAX_FORWARD_TARGETS = 10;

const findMessage = async (messageId, userId, extra = {}) => {
    if (!isObjectId(messageId)) return null;
    const message = await Message.findOne({ _id: messageId, isDeleted: false, ...extra });
    if (!message) return null;
    const conversation = await findMemberConversation(message.conversationId, userId);
    if (!conversation) return null;
    const clearedAt = await getClearedAt(conversation._id, userId);
    const visible = await Message.exists({ ...visibleFilter(conversation._id, userId, clearedAt), _id: message._id });
    return visible ? { message, conversation } : null;
};

const directConversation = async (senderId, receiverId) => {
    if (!isObjectId(receiverId) || receiverId === String(senderId)) return null;
    if (!(await User.exists({ _id: receiverId }))) return null;
    const existing = await Conversation.findOne({ members: { $all: [senderId, receiverId] }, isGroup: false });
    return existing || Conversation.create({ members: [senderId, receiverId] });
};

module.exports = (io, socket) => {
    const allow = createSocketLimiter(30, 10000);
    const userId = socket.user._id;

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

    const patch = (conversation, message, changes) =>
        emitToMembers(io, conversation, "messagePatched", { messageId: String(message._id), changes });

    handle("sendMessage", async ({ conversationId, text, replyTo }) => {
        if (!isValidText(text)) return { error: "Message is empty or too long" };

        const conversation = await findMemberConversation(conversationId, userId);
        if (!conversation) return { error: "Conversation not found" };
        if (await isConversationBlocked(conversation, userId)) return { error: "You cannot message this contact" };

        const parent = isObjectId(replyTo)
            ? await Message.exists({ _id: replyTo, conversationId: conversation._id })
            : null;

        const message = new Message({
            conversationId: conversation._id,
            sender: userId,
            text,
            replyTo: parent?._id || null,
            expiresAt: expiryFor(conversation),
        });

        return { message: await deliverMessage(io, conversation, message, socket.user) };
    });

    handle("forwardMessage", async ({ messageId, conversationIds = [], userIds = [] }) => {
        const found = await findMessage(messageId, userId);
        if (!found) return { error: "Message not found" };
        if (!Array.isArray(conversationIds) || !Array.isArray(userIds)) return { error: "Invalid request" };

        const total = conversationIds.length + userIds.length;
        if (!total || total > MAX_FORWARD_TARGETS) return { error: `Choose 1 to ${MAX_FORWARD_TARGETS} chats` };

        const targets = [
            ...(await Promise.all(conversationIds.map((id) => findMemberConversation(id, userId)))),
            ...(await Promise.all(userIds.map((id) => directConversation(userId, String(id))))),
        ].filter(Boolean);
        const allowed = [];
        for (const target of targets) {
            if (!(await isConversationBlocked(target, userId))) allowed.push(target);
        }

        const source = found.message;
        for (const conversation of allowed) {
            const message = new Message({
                conversationId: conversation._id,
                sender: userId,
                text: source.text,
                fileName: source.fileName,
                media: source.media,
                messageType: source.messageType,
                isForwarded: true,
                expiresAt: expiryFor(conversation),
            });
            await deliverMessage(io, conversation, message, socket.user);
        }

        return { ok: true, count: allowed.length };
    });

    handle("editMessage", async ({ messageId, text }) => {
        if (!isValidText(text)) return { error: "Message is empty or too long" };

        const found = await findMessage(messageId, userId, { sender: userId });
        if (!found) return { error: "Message not found" };

        found.message.text = text;
        found.message.isEdited = true;
        found.message.mentions = await findMentions(found.conversation, text, userId);
        await found.message.save();

        emitToMembers(io, found.conversation, "messageEdited", { messageId, text });
        return { ok: true };
    });

    handle("deleteMessage", async ({ messageId, scope }) => {
        if (scope === "me") {
            if (!isObjectId(messageId)) return { error: "Message not found" };
            const message = await Message.findById(messageId).select("conversationId");
            if (!message || !(await findMemberConversation(message.conversationId, userId))) {
                return { error: "Message not found" };
            }
            await Message.updateOne(
                { _id: messageId },
                { $addToSet: { deletedFor: userId }, $pull: { starredBy: userId } },
                { timestamps: false }
            );
            io.to(String(userId)).emit("messageRemoved", { messageId });
            return { ok: true };
        }

        const found = await findMessage(messageId, userId, { sender: userId });
        if (!found) return { error: "Message not found" };

        const { media } = found.message;
        found.message.isDeleted = true;
        found.message.text = "This message was deleted";
        found.message.media = null;
        found.message.isPinned = false;
        found.message.reactions = [];
        await found.message.save();
        await releaseMedia(media, found.message._id);

        emitToMembers(io, found.conversation, "messageDeleted", { messageId });
        return { ok: true };
    });

    handle("reactMessage", async ({ messageId, emoji }) => {
        if (typeof emoji !== "string" || !emoji || emoji.length > 8) return { error: "Invalid reaction" };
        const found = await findMessage(messageId, userId);
        if (!found) return { error: "Message not found" };

        const { message } = found;
        const mine = message.reactions.find((item) => String(item.user) === String(userId));
        const others = message.reactions.filter((item) => String(item.user) !== String(userId));
        message.reactions = mine?.emoji === emoji ? others : [...others, { user: userId, emoji }];
        await message.save({ timestamps: false });

        patch(found.conversation, message, { reactions: message.toObject().reactions });
        return { ok: true };
    });

    handle("pinMessage", async ({ messageId }) => {
        const found = await findMessage(messageId, userId);
        if (!found) return { error: "Message not found" };

        found.message.isPinned = !found.message.isPinned;
        await found.message.save({ timestamps: false });

        patch(found.conversation, found.message, { isPinned: found.message.isPinned });
        return { ok: true };
    });

    handle("starMessage", async ({ messageId }) => {
        const found = await findMessage(messageId, userId);
        if (!found) return { error: "Message not found" };

        const starred = found.message.starredBy.some((id) => String(id) === String(userId));
        await Message.updateOne(
            { _id: messageId },
            starred ? { $pull: { starredBy: userId } } : { $addToSet: { starredBy: userId } },
            { timestamps: false }
        );

        const { isStarred } = toClientMessage(found.message, userId);
        io.to(String(userId)).emit("messagePatched", { messageId, changes: { isStarred: !isStarred } });
        return { ok: true };
    });
};
