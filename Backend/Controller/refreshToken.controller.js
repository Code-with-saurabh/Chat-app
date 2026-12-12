const jwt = require("jsonwebtoken");
const config = require("../config/env");
const ApiError = require("../Utilities/ApiError");
const ApiResponse = require("../Utilities/ApiResponse");
const asyncHandler = require("../Utilities/AsyncHandler");
const User = require("../models/userSchema.models");
const RefreshToken = require("../models/refreshTokenSchema.models");
const { hashToken } = require("../Utilities/tokens");
const { isRevoked, revokeSessions } = require("../Utilities/sessions");

const refreshAccessToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    if (typeof refreshToken !== "string" || !refreshToken) {
        throw new ApiError(401, "Refresh token is required");
    }

    if (!(await RefreshToken.exists({ token: hashToken(refreshToken) }))) {
        throw new ApiError(403, "Invalid refresh token");
    }

    let decoded;
    try {
        decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
    } catch {
        throw new ApiError(403, "Refresh token expired or invalid");
    }

    const user = await User.findById(decoded.id);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (isRevoked(decoded, user)) {
        throw new ApiError(403, "Session expired, please log in again");
    }

    return res.status(200).json(
        new ApiResponse(200, { accessToken: await user.accessToken() }, "Access token refreshed successfully")
    );
});

const logout = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    if (typeof refreshToken === "string" && refreshToken) {
        await RefreshToken.deleteOne({ token: hashToken(refreshToken), user: req.user._id });
    }

    return res.status(200).json(new ApiResponse(200, null, "Logged out successfully"));
});

const logoutAll = asyncHandler(async (req, res) => {
    await revokeSessions(req.app.get("io"), req.user);

    return res.status(200).json(new ApiResponse(200, null, "Logged out from all devices"));
});

module.exports = { refreshAccessToken, logout, logoutAll };
