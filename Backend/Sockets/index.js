const jwt = require("jsonwebtoken");
const config = require("../config/env");
const User = require("../models/userSchema.models");
const { isRevoked } = require("../Utilities/sessions");
const userSocket = require("./user.socket");
const messageSocket = require("./message.socket");

module.exports = (io) => {
    io.use(async (socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error("Authentication error"));
        }

        try {
            const decoded = jwt.verify(token, config.jwt.secret);
            const user = await User.findById(decoded.id).select("-Password");
            if (!user || isRevoked(decoded, user)) {
                return next(new Error("Authentication error"));
            }
            socket.user = user;
            next();
        } catch (err) {
            next(new Error("Invalid token"));
        }
    });

    io.on("connection", (socket) => {
        userSocket(io, socket);
        messageSocket(io, socket);
    });
};
