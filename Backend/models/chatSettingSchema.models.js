const mongoose = require("mongoose");

const chatSettingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "MainUser", required: true },
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "conversation", required: true },
    archived: { type: Boolean, default: false },
    muted: { type: Boolean, default: false },
    wallpaper: { type: String, default: "" },
    clearedAt: { type: Date, default: null },
}, { timestamps: true });

chatSettingSchema.index({ user: 1, conversation: 1 }, { unique: true });

module.exports = mongoose.model("chatSetting", chatSettingSchema);
