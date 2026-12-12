const mongoose = require("mongoose");
const ApiError = require("./ApiError");
const limits = require("../config/limits");

const isObjectId = (value) => typeof value === "string" && mongoose.isValidObjectId(value);

const asTrimmedString = (value) => (typeof value === "string" ? value.trim() : "");

const assertUsername = (username) => {
    if (!limits.USERNAME_PATTERN.test(username)) {
        throw new ApiError(400, "Username must be 3-30 characters: letters, numbers, spaces, . _ -");
    }
};

const assertEmail = (email) => {
    if (email.length > 254 || !limits.EMAIL_PATTERN.test(email)) {
        throw new ApiError(400, "Enter a valid email address");
    }
};

const assertPassword = (password) => {
    if (
        typeof password !== "string" ||
        password.length < limits.MIN_PASSWORD_LENGTH ||
        password.length > limits.MAX_PASSWORD_LENGTH
    ) {
        throw new ApiError(
            400,
            `Password must be ${limits.MIN_PASSWORD_LENGTH}-${limits.MAX_PASSWORD_LENGTH} characters`
        );
    }
};

const isValidText = (text) =>
    typeof text === "string" && text.trim().length > 0 && text.length <= limits.MAX_TEXT_LENGTH;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = {
    isObjectId,
    asTrimmedString,
    assertUsername,
    assertEmail,
    assertPassword,
    isValidText,
    escapeRegex,
};
