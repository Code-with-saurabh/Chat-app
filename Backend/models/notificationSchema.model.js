const mongoose = require("mongoose")
const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MainUser",
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MainUser",
    },
    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "conversation",
    },
    messageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "message",
    },
    type: {
        type: String,
        enum: ["message", "friend_request"],
    },
    isRead: {
        type: Boolean,
        default: false,
    }
}, { timestamps: true });

notificationSchema.index({ recipient: 1, createdAt: -1 });

module.exports = mongoose.model("notification", notificationSchema)