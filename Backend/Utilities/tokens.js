const crypto = require("crypto");
const RefreshToken = require("../models/refreshTokenSchema.models");
const { REFRESH_TOKEN_DAYS } = require("../config/limits");

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const issueTokens = async (user) => {
    const accessToken = await user.accessToken();
    const refreshToken = await user.refreshToken();

    await RefreshToken.create({
        user: user._id,
        token: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000),
    });

    return { accessToken, refreshToken };
};

module.exports = { issueTokens, hashToken };
