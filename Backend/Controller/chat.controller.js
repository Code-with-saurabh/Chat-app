const Conversation = require("../models/conversationSchema.models");
const Message = require("../models/messageSchema.models");
const Notification = require("../models/notificationSchema.model");
const ChatSetting = require("../models/chatSettingSchema.models");
const User = require("../models/userSchema.models");
const ApiResponse = require("../Utilities/ApiResponse");
const ApiError = require("../Utilities/ApiError");
const asyncHandler = require("../Utilities/AsyncHandler");
const { requireMemberConversation } = require("../Utilities/membership");
const { storeFile, removeStoredFile } = require("../Utilities/storage");
const { toPublicUser } = require("../Utilities/publicUser");
const { REPLY_FIELDS, visibleFilter, getClearedAt, toClientMessage, canEditGroup } = require("../Utilities/chat");
const { asTrimmedString, isObjectId } = require("../Utilities/validators");
const { AVATAR_OPTIONS } = require("../config/avatar");
const { emitToMembers, pushNotification } = require("../Sockets/deliver");

const WALLPAPERS = ["", "mint", "sky", "peach", "lavender", "night", "plain"];
const TIMERS = [0, 30, 300, 3600, 86400, 604800];
const PREFS = ["message", "group", "invite", "status", "sound", "desktop"];

const ok = (res, data, message = "OK") => res.status(200).json(new ApiResponse(200, data, message));

const toSetting = (item) => ({
    archived: item.archived,
    muted: item.muted,
    wallpaper: item.wallpaper,
});

const saveSetting = async (req, conversationId, changes) => {
    const previous = await ChatSetting.findOne({ user: req.user._id, conversation: conversationId });
    const setting = await ChatSetting.findOneAndUpdate(
        { user: req.user._id, conversation: conversationId },
        changes,
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    if (changes.wallpaper !== undefined && previous?.wallpaper !== setting.wallpaper) {
        await removeStoredFile(previous?.wallpaper);
    }
    req.app
        .get("io")
        .to(String(req.user._id))
        .emit("chatSettingsChanged", { conversationId: String(conversationId), setting: toSetting(setting) });
    return toSetting(setting);
};

const getSettings = asyncHandler(async (req, res) => {
    const items = await ChatSetting.find({ user: req.user._id });
    const chats = Object.fromEntries(items.map((item) => [String(item.conversation), toSetting(item)]));
    return ok(res, {
        chats,
        preferences: req.user.notificationPrefs,
        status: req.user.status || "",
        blocked: (req.user.blockedUsers || []).map(String),
    });
});

const updateSetting = asyncHandler(async (req, res) => {
    const conversation = await requireMemberConversation(req.params.conversationId, req.user._id);
    const changes = {};
    if (typeof req.body.archived === "boolean") changes.archived = req.body.archived;
    if (typeof req.body.muted === "boolean") changes.muted = req.body.muted;
    if (WALLPAPERS.includes(req.body.wallpaper)) changes.wallpaper = req.body.wallpaper;
    return ok(res, await saveSetting(req, conversation._id, changes));
});

const uploadWallpaper = asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, "Image is required");
    const conversation = await requireMemberConversation(req.params.conversationId, req.user._id);
    const wallpaper = await storeFile(req.file, AVATAR_OPTIONS);
    return ok(res, await saveSetting(req, conversation._id, { wallpaper }));
});

const clearChat = asyncHandler(async (req, res) => {
    const conversation = await requireMemberConversation(req.params.conversationId, req.user._id);
    await saveSetting(req, conversation._id, { clearedAt: new Date() });
    await Promise.all([
        Message.updateMany(
            { conversationId: conversation._id },
            { $pull: { starredBy: req.user._id } },
            { timestamps: false }
        ),
        Notification.deleteMany({ conversationId: conversation._id, recipient: req.user._id }),
    ]);
    return ok(res, null, "Chat cleared");
});

const setDisappearing = asyncHandler(async (req, res) => {
    const conversation = await requireMemberConversation(req.params.conversationId, req.user._id);
    const seconds = Number(req.body.seconds);
    if (!TIMERS.includes(seconds)) throw new ApiError(400, "Invalid duration");
    if (!canEditGroup(conversation, req.user._id)) throw new ApiError(403, "Only admins can change this");

    conversation.disappearingSeconds = seconds;
    await conversation.save();
    emitToMembers(req.app.get("io"), conversation, "disappearingChanged", {
        conversationId: String(conversation._id),
        seconds,
    });
    return ok(res, { seconds });
});

const listMessages = async (req, filter) => {
    const messages = await Message.find(filter).sort({ createdAt: -1 }).limit(100).populate(REPLY_FIELDS);
    return messages.map((message) => toClientMessage(message, req.user._id));
};


const getStarred = asyncHandler(async (req, res) => {
    const id = String(req.query.conversationId || "");
    const conversations = await Conversation.find({
        members: req.user._id,
        ...(isObjectId(id) ? { _id: id } : {}),
    }).select("_id");

    const filters = await Promise.all(
        conversations.map(async ({ _id }) =>
            visibleFilter(_id, req.user._id, await getClearedAt(_id, req.user._id))
        )
    );
    if (!filters.length) return ok(res, []);
    return ok(res, await listMessages(req, { $and: [{ $or: filters }], starredBy: req.user._id }));
});

const updatePreferences = asyncHandler(async (req, res) => {
    const changes = {};
    PREFS.forEach((key) => {
        if (typeof req.body[key] === "boolean") changes[`notificationPrefs.${key}`] = req.body[key];
    });
    const user = await User.findByIdAndUpdate(req.user._id, changes, { new: true });
    return ok(res, user.notificationPrefs);
});

const updateStatus = asyncHandler(async (req, res) => {
    const status = asTrimmedString(req.body.status).slice(0, 140);
    const user = await User.findByIdAndUpdate(req.user._id, { status }, { new: true });
    const io = req.app.get("io");
    io.emit("userUpdated", toPublicUser(io, user));

    if (status && status !== req.user.status) {
        const conversations = await Conversation.find({ members: user._id }).select("members");
        const contacts = new Set(conversations.flatMap((item) => item.members.map(String)));
        contacts.delete(String(user._id));
        await Notification.deleteMany({ sender: user._id, type: "status" });
        await Promise.all(
            [...contacts].map((id) =>
                pushNotification(io, id, user, { type: "status", text: `updated status: ${status}` })
            )
        );
    }

    return ok(res, { status });
});

module.exports = {
    getSettings,
    updateSetting,
    uploadWallpaper,
    clearChat,
    setDisappearing,
    getStarred,
    updatePreferences,
    updateStatus,
};
