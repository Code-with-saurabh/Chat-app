const Conversation = require("../models/conversationSchema.models");
const Notification = require("../models/notificationSchema.model");
const User = require("../models/userSchema.models");
const { REPLY_FIELDS, toClientMessage } = require("../Utilities/chat");

const emitToMembers = (io, conversation, event, payload) => {
    io.to(conversation.members.map(String)).emit(event, payload);
};

const pushNotification = async (io, recipient, sender, data, message = null) => {
    const notification = await Notification.create({
        recipient,
        sender: sender._id,
        messageId: message?._id,
        ...data,
    });

    io.to(String(recipient)).emit("newNotification", {
        _id: notification._id,
        type: notification.type,
        title: notification.title,
        text: notification.text,
        conversationId: data.conversationId ? String(data.conversationId) : null,
        groupId: data.groupId ? String(data.groupId) : null,
        createdAt: notification.createdAt,
        isRead: false,
        sender: { _id: sender._id, Username: sender.Username, ProfileImage: sender.ProfileImage },
        messageId: message ? { _id: message._id, text: message.text, messageType: message.messageType } : null,
    });
};

const findMentions = async (conversation, text, senderId) => {
    if (!conversation.isGroup || !text || !text.includes("@")) return [];
    const users = await User.find({ _id: { $in: conversation.members, $ne: senderId } }).select("Username");
    const lower = text.toLowerCase();

    return users
        .filter((user) => {
            const tag = `@${user.Username.toLowerCase()}`;
            const at = lower.indexOf(tag);
            return at !== -1 && !/\w/.test(lower[at + tag.length] || "");
        })
        .map((user) => user._id);
};

const deliverMessage = async (io, conversation, message, sender) => {
    const receivers = conversation.members.map(String).filter((id) => id !== String(sender._id));

    message.deliveredTo = receivers.filter((id) => io.sockets.adapter.rooms.has(id));
    message.mentions = await findMentions(conversation, message.text, sender._id);
    await message.save();
    if (message.replyTo) await message.populate(REPLY_FIELDS);

    await Conversation.findByIdAndUpdate(conversation._id, { lastMessage: message._id });

    const data = toClientMessage(message);
    emitToMembers(io, conversation, "receiveMessage", data);

    const mentioned = message.mentions.map(String);
    await Promise.all(
        receivers.map((id) => {
            let type = conversation.isGroup ? "group_message" : "message";
            if (mentioned.includes(id)) type = "mention";
            return pushNotification(
                io,
                id,
                sender,
                { conversationId: conversation._id, type, title: conversation.groupName },
                message
            );
        })
    );

    return data;
};

module.exports = { deliverMessage, emitToMembers, pushNotification, findMentions };
