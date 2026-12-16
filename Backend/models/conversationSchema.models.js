const mongoose = require("mongoose")

const userRef = { type: mongoose.Schema.Types.ObjectId, ref: "MainUser" };

const conversationSchema = new mongoose.Schema({
    members: [userRef],
    isGroup: {
        type: Boolean,
        default: false,
    },
    groupName: { type: String, trim: true, maxlength: 60 },
    groupImage: { type: String, default: null },
    groupDescription: { type: String, default: "", maxlength: 500 },
    admins: [userRef],
    createdBy: userRef,
    editPermission: { type: String, enum: ["admins", "all"], default: "admins" },
    approveJoin: { type: Boolean, default: true },
    inviteCode: { type: String, index: true, sparse: true },
    joinRequests: [userRef],
    disappearingSeconds: { type: Number, default: 0 },
    lastMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "message",
    }
}, { timestamps: true });

conversationSchema.index({ members: 1 });

module.exports = mongoose.model("conversation", conversationSchema)
