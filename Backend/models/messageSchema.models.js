const mongoose = require("mongoose")

const userRef = { type: mongoose.Schema.Types.ObjectId, ref: "MainUser" };

const messageSchema = new mongoose.Schema({
    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "conversation",
        required: true,
    },
    sender: { ...userRef, required: true },
    text: {
        type: String,
        maxlength: 65536,
    },
    fileName: {
        type: String,
    },
    media: {
        type: String,
        default: null,
    },
    messageType: {
        type: String,
        enum: ["text", "image", "video", "audio", "file"],
        default: "text",
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
    isEdited: {
        type: Boolean,
        default: false,
    },
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "message", default: null },
    isForwarded: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    reactions: [{ _id: false, user: userRef, emoji: String }],
    mentions: [userRef],
    starredBy: [userRef],
    deletedFor: [userRef],
    deliveredTo: [userRef],
    seenBy: [userRef],
    expiresAt: { type: Date, default: null },
}, { timestamps: true });

messageSchema.index({ conversationId: 1, createdAt: 1 });
messageSchema.index({ expiresAt: 1 });
messageSchema.index({ starredBy: 1 });

module.exports = mongoose.model("message", messageSchema)
