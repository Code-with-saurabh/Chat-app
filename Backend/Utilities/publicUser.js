const toPublicUser = (io, user) => ({
    id: user._id.toString(),
    username: user.Username,
    profileImage: user.ProfileImage || null,
    isOnline: io.sockets.adapter.rooms.has(user._id.toString()),
    lastSeen: user.lastSeen || null,
    status: user.status || "",
});

const toAccount = (user) => ({
    id: user._id.toString(),
    username: user.Username,
    email: user.Email,
    profileImage: user.ProfileImage || null,
});

module.exports = { toPublicUser, toAccount };
