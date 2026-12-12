const RefreshToken = require("../models/refreshTokenSchema.models");

const isRevoked = (decoded, user) =>
    Boolean(user.sessionsValidAfter) && decoded.iat < Math.floor(user.sessionsValidAfter.getTime() / 1000);

const revokeSessions = async (io, user) => {
    user.sessionsValidAfter = new Date();
    await user.save();
    await RefreshToken.deleteMany({ user: user._id });
    io.in(String(user._id)).disconnectSockets(true);
};

module.exports = { isRevoked, revokeSessions };
