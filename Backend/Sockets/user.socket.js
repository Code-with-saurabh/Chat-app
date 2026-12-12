const User = require("../models/userSchema.models");

// A user is online while at least one of their sockets is in the room named after their id.
const isUserOnline = (io, userId) => io.sockets.adapter.rooms.has(userId.toString());

const userSocket = (io, socket) => {
    const userId = socket.user._id.toString();
    socket.userId = userId;
    socket.join(userId);

    User.findByIdAndUpdate(userId, { isOnline: true }).exec();
    socket.broadcast.emit("userOnline", { userId });

    socket.on("typing", ({ receiverId } = {}) => {
        if (receiverId) {
            io.to(receiverId.toString()).emit("userTyping", { senderId: userId });
        }
    });

    socket.on("stopTyping", ({ receiverId } = {}) => {
        if (receiverId) {
            io.to(receiverId.toString()).emit("userStopTyping", { senderId: userId });
        }
    });

    socket.on("disconnect", async () => {
        // Another tab is still open.
        if (isUserOnline(io, userId)) return;

        const lastSeen = new Date();
        io.emit("userOffline", { userId, lastSeen });
        await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen });
    });
};

module.exports = userSocket;
module.exports.isUserOnline = isUserOnline;
