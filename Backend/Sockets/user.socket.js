const User = require("../models/userSchema.models");
const { isObjectId } = require("../Utilities/validators");

module.exports = (io, socket) => {
    const userId = socket.user._id.toString();
    const isOnline = () => io.sockets.adapter.rooms.has(userId);

    socket.join(userId);
    socket.broadcast.emit("userOnline", { userId });
    User.updateOne({ _id: userId }, { isOnline: true }).catch(console.error);

    const forwardTyping = (from, to) => {
        socket.on(from, ({ receiverId } = {}) => {
            if (isObjectId(receiverId)) io.to(receiverId).emit(to, { senderId: userId });
        });
    };

    forwardTyping("typing", "userTyping");
    forwardTyping("stopTyping", "userStopTyping");

    socket.on("disconnect", async () => {
        if (isOnline()) return;

        const lastSeen = new Date();
        io.emit("userOffline", { userId, lastSeen });
        await User.updateOne({ _id: userId }, { isOnline: false, lastSeen }).catch(console.error);
    });
};
