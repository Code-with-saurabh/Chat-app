const User = require("../models/userSchema.models");
const { isObjectId } = require("../Utilities/validators");
const { findMemberConversation } = require("../Utilities/membership");
const { markDelivered } = require("./receipts");

module.exports = (io, socket) => {
    const userId = socket.user._id.toString();
    const isOnline = () => io.sockets.adapter.rooms.has(userId);

    socket.join(userId);
    socket.broadcast.emit("userOnline", { userId });
    markDelivered(io, userId).catch(console.error);

    const forwardTyping = (from, to, isTyping) => {
        socket.on(from, async ({ receiverId, conversationId } = {}) => {
            if (conversationId) {
                const conversation = await findMemberConversation(conversationId, userId).catch(() => null);
                if (!conversation?.isGroup) return;
                const others = conversation.members.map(String).filter((id) => id !== userId);
                if (others.length) {
                    io.to(others).emit("groupTyping", { conversationId: String(conversationId), userId, isTyping });
                }
            } else if (isObjectId(receiverId)) {
                io.to(receiverId).emit(to, { senderId: userId });
            }
        });
    };

    forwardTyping("typing", "userTyping", true);
    forwardTyping("stopTyping", "userStopTyping", false);

    socket.on("disconnect", async () => {
        if (isOnline()) return;

        const lastSeen = new Date();
        io.emit("userOffline", { userId, lastSeen });
        await User.updateOne({ _id: userId }, { lastSeen }).catch(console.error);
    });
};
