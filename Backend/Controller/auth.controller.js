const ApiError = require("../Utilities/ApiError");
const ApiResponse = require("../Utilities/ApiResponse");
const asyncHandler = require("../Utilities/AsyncHandler");
const User = require("../models/userSchema.models");
const { issueTokens } = require("../Utilities/tokens");
const { storeFile, removeFile } = require("../Utilities/storage");
const { toAccount, toPublicUser } = require("../Utilities/publicUser");
const {
    asTrimmedString,
    assertUsername,
    assertEmail,
    assertPassword,
} = require("../Utilities/validators");
const { AVATAR_OPTIONS } = require("../config/avatar");

const register = asyncHandler(async (req, res) => {
    const username = asTrimmedString(req.body.username);
    const email = asTrimmedString(req.body.email).toLowerCase();
    const { password } = req.body;

    try {
        assertUsername(username);
        assertEmail(email);
        assertPassword(password);

        const existing = await User.findOne({ $or: [{ Username: username }, { Email: email }] });
        if (existing) {
            throw new ApiError(409, existing.Username === username ? "Username already in use" : "Email already in use");
        }
    } catch (error) {
        if (req.file) await removeFile(req.file.path);
        throw error;
    }

    const user = await User.create({
        Username: username,
        Email: email,
        Password: password,
        ProfileImage: req.file ? await storeFile(req.file, AVATAR_OPTIONS) : null,
    });

    const io = req.app.get("io");
    io.emit("userJoined", toPublicUser(io, user));

    return res.status(201).json(new ApiResponse(201, toAccount(user), "User registered successfully"));
});

const login = asyncHandler(async (req, res) => {
    const username = asTrimmedString(req.body.username);
    const { password } = req.body;

    if (!username || typeof password !== "string" || !password) {
        throw new ApiError(400, "Username and password are required");
    }

    const user = await User.findOne({ Username: username });

    if (!user || !user.comparePassword(password)) {
        throw new ApiError(401, "Invalid username or password");
    }

    const tokens = await issueTokens(user);

    return res.status(200).json(
        new ApiResponse(200, { ...toAccount(user), ...tokens }, "User login successful")
    );
});

module.exports = { register, login };
