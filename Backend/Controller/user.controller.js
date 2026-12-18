const ApiError = require("../Utilities/ApiError");
const ApiResponse = require("../Utilities/ApiResponse");
const asyncHandler = require("../Utilities/AsyncHandler");
const User = require("../models/userSchema.models");
const Conversation = require("../models/conversationSchema.models");
const { issueTokens } = require("../Utilities/tokens");
const { revokeSessions } = require("../Utilities/sessions");
const { storeFile, removeFile, removeStoredFile } = require("../Utilities/storage");
const { toAccount, toPublicUser } = require("../Utilities/publicUser");
const {
    asTrimmedString,
    assertUsername,
    assertEmail,
    assertPassword,
    escapeRegex,
} = require("../Utilities/validators");
const { AVATAR_OPTIONS } = require("../config/avatar");

const { latestVisible } = require("../Utilities/chat");
const { isObjectId } = require("../Utilities/validators");

const PUBLIC_FIELDS = "Username ProfileImage lastSeen status";

const getMe = asyncHandler(async (req, res) => {
    return res.status(200).json(new ApiResponse(200, toAccount(req.user), "Profile fetched"));
});

const searchUsers = asyncHandler(async (req, res) => {
    const username = asTrimmedString(req.query.username).slice(0, 30);

    if (!username) {
        throw new ApiError(400, "Username query parameter is required");
    }

    const users = await User.find({
        _id: { $ne: req.user._id },
        Username: { $regex: escapeRegex(username), $options: "i" },
    })
        .select(PUBLIC_FIELDS)
        .limit(5);

    const io = req.app.get("io");

    return res.status(200).json(
        new ApiResponse(200, users.map((user) => toPublicUser(io, user)), "Users found")
    );
});

const getAllUsers = asyncHandler(async (req, res) => {
    const currentUserId = req.user._id;
    const io = req.app.get("io");

    const [users, conversations] = await Promise.all([
        User.find({ _id: { $ne: currentUserId } }).select(PUBLIC_FIELDS),
        Conversation.find({ members: currentUserId, isGroup: false }),
    ]);

    const previews = new Map(
        await Promise.all(
            conversations.map(async (item) => [String(item._id), await latestVisible(item._id, currentUserId)])
        )
    );

    const conversationByUser = new Map(
        conversations.map((conversation) => [
            String(conversation.members.find((id) => String(id) !== String(currentUserId))),
            conversation,
        ])
    );

    const list = users.map((user) => {
        const conversation = conversationByUser.get(String(user._id));
        return {
            ...toPublicUser(io, user),
            conversationId: conversation ? String(conversation._id) : null,
            lastMessage: (conversation && previews.get(String(conversation._id))) || null,
        };
    });

    list.sort(
        (a, b) =>
            new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0) ||
            a.username.localeCompare(b.username)
    );

    return res.status(200).json(new ApiResponse(200, list, "Users fetched successfully"));
});

const validateProfileChange = async (user, { username, email, password, currentPassword }) => {
    if (username !== user.Username) assertUsername(username);
    if (email !== user.Email.toLowerCase()) assertEmail(email);

    if (password) {
        assertPassword(password);
        if (typeof currentPassword !== "string" || !user.comparePassword(currentPassword)) {
            throw new ApiError(400, "Current password is incorrect");
        }
    }

    const duplicate = await User.findOne({
        _id: { $ne: user._id },
        $or: [{ Username: username }, { Email: email }],
    });

    if (duplicate) {
        throw new ApiError(409, duplicate.Username === username ? "Username already taken" : "Email already registered");
    }
};

const updateProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    const change = {
        username: asTrimmedString(req.body.username),
        email: asTrimmedString(req.body.email).toLowerCase(),
        password: req.body.password,
        currentPassword: req.body.currentPassword,
    };

    try {
        await validateProfileChange(user, change);
    } catch (error) {
        if (req.file) await removeFile(req.file.path);
        throw error;
    }

    const previousImage = user.ProfileImage;

    user.Username = change.username;
    user.Email = change.email;
    if (change.password) user.Password = change.password;
    if (req.file) user.ProfileImage = await storeFile(req.file, AVATAR_OPTIONS);
    else if (req.body.removePhoto === "true") user.ProfileImage = null;

    await user.save();

    if (previousImage !== user.ProfileImage) await removeStoredFile(previousImage);

    const io = req.app.get("io");

    let tokens = {};
    if (change.password) {
        await revokeSessions(io, user);
        tokens = await issueTokens(user);
    }

    io.emit("userUpdated", toPublicUser(io, user));

    return res.status(200).json(
        new ApiResponse(200, { ...toAccount(user), ...tokens }, "Profile updated successfully")
    );
});

const changeBlock = (block) =>
    asyncHandler(async (req, res) => {
        const targetId = req.params.userId;
        if (!isObjectId(targetId) || targetId === String(req.user._id)) {
            throw new ApiError(400, "Invalid user");
        }
        if (!(await User.exists({ _id: targetId }))) {
            throw new ApiError(404, "User not found");
        }

        const update = block ? { $addToSet: { blockedUsers: targetId } } : { $pull: { blockedUsers: targetId } };
        const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select("blockedUsers");
        const blocked = user.blockedUsers.map(String);

        req.app.get("io").to(String(req.user._id)).emit("blockedChanged", { blocked });
        return res.status(200).json(new ApiResponse(200, { blocked }, block ? "User blocked" : "User unblocked"));
    });

const blockUser = changeBlock(true);
const unblockUser = changeBlock(false);

module.exports = { getMe, searchUsers, getAllUsers, updateProfile, blockUser, unblockUser };
