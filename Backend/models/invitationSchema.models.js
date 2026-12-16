const mongoose = require("mongoose");

const invitationSchema = new mongoose.Schema({
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "conversation", required: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: "MainUser", required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: "MainUser", required: true },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
}, { timestamps: true });

invitationSchema.index({ to: 1, status: 1 });
invitationSchema.index({ from: 1, status: 1 });
invitationSchema.index({ conversation: 1, to: 1 }, { unique: true });

module.exports = mongoose.model("invitation", invitationSchema);
