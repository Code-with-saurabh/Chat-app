const jwt = require("jsonwebtoken");
const config = require("../config/env");
const ApiError = require("../Utilities/ApiError.js");
const asyncHandler = require("../Utilities/AsyncHandler");
const User = require("../models/userSchema.models.js");
const { isRevoked } = require("../Utilities/sessions");

const verifyJWT = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new ApiError(401, "Unauthorized request - No token");
    }

    const token = authHeader.split(" ")[1];

    let decoded;

    try {
        decoded = jwt.verify(token, config.jwt.secret);
    } catch (error) {
        throw new ApiError(401, "Invalid or expired token");
    }

    const user = await User.findById(decoded.id).select("-Password");

    if (!user) {
        throw new ApiError(401, "User not found");
    }

    if (isRevoked(decoded, user)) {
        throw new ApiError(401, "Session expired, please log in again");
    }

    req.user = user;

    next();
});

module.exports = verifyJWT;
