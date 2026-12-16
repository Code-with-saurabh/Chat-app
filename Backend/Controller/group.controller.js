const crypto = require("crypto");
const Conversation = require("../models/conversationSchema.models");
const Message = require("../models/messageSchema.models");
const Notification = require("../models/notificationSchema.model");
const ChatSetting = require("../models/chatSettingSchema.models");
const Invitation = require("../models/invitationSchema.models");
const User = require("../models/userSchema.models");
const ApiResponse = require("../Utilities/ApiResponse");
const ApiError = require("../Utilities/ApiError");
const asyncHandler = require("../Utilities/AsyncHandler");
const { requireMemberConversation } = require("../Utilities/membership");
const { storeFile, removeFile, removeStoredFile } = require("../Utilities/storage");
const { toPublicUser } = require("../Utilities/publicUser");
const { latestVisible, releaseMedia, isAdmin, canEditGroup } = require("../Utilities/chat");
const { asTrimmedString, isObjectId } = require("../Utilities/validators");
const { AVATAR_OPTIONS } = require("../config/avatar");
const { pushNotification } = require("../Sockets/deliver");

const MAX_MEMBERS = 256;
const USER_FIELDS = "Username ProfileImage lastSeen status";

const ok = (res, data, message = "OK", status = 200) =>
    res.status(status).json(new ApiResponse(status, data, message));

const groupsChanged = (io, userIds, groupId) => {
    const ids = userIds.map(String);
    if (ids.length) io.to(ids).emit("groupsChanged", { groupId: String(groupId) });
};

const invitationsChanged = (io, userIds) => {
    const ids = userIds.map(String);
    if (ids.length) io.to(ids).emit("invitationsChanged");
};

const requireGroup = async (groupId, userId) => {
    const group = await requireMemberConversation(groupId, userId);
    if (!group.isGroup) throw new ApiError(400, "This is not a group");
    return group;
};

const requireAdmin = async (groupId, userId) => {
    const group = await requireGroup(groupId, userId);
    if (!isAdmin(group, userId)) throw new ApiError(403, "Only group admins can do this");
    return group;
};

const assertName = (name) => {
    if (!name || name.length > 60) throw new ApiError(400, "Group name must be 1-60 characters");
    return name;
};

const serializeGroup = async (io, group, userId) => {
    const admin = isAdmin(group, userId);
    const [members, requests, lastMessage] = await Promise.all([
        User.find({ _id: { $in: group.members } }).select(USER_FIELDS),
        admin ? User.find({ _id: { $in: group.joinRequests } }).select(USER_FIELDS) : [],
        latestVisible(group._id, userId),
    ]);

    return {
        conversationId: String(group._id),
        name: group.groupName,
        image: group.groupImage,
        description: group.groupDescription,
        members: members.map((user) => toPublicUser(io, user)),
        admins: group.admins.map(String),
        createdBy: String(group.createdBy || ""),
        editPermission: group.editPermission,
        approveJoin: group.approveJoin,
        inviteCode: canEditGroup(group, userId) ? group.inviteCode : null,
        joinRequests: requests.map((user) => toPublicUser(io, user)),
        disappearingSeconds: group.disappearingSeconds,
        lastMessage,
        createdAt: group.createdAt,
    };
};

const sendInvitations = async (io, group, sender, userIds) => {
    const members = new Set(group.members.map(String));
    const wanted = [...new Set(userIds.map(String))].filter((id) => isObjectId(id) && !members.has(id));
    const users = await User.find({ _id: { $in: wanted } }).select("_id");
    const sent = [];

    for (const user of users) {
        const existing = await Invitation.findOne({ conversation: group._id, to: user._id });
        if (existing?.status === "pending") continue;

        await Invitation.findOneAndUpdate(
            { conversation: group._id, to: user._id },
            { from: sender._id, status: "pending" },
            { upsert: true }
        );
        await pushNotification(io, user._id, sender, {
            type: "invite",
            groupId: group._id,
            title: group.groupName,
            text: `invited you to join ${group.groupName}`,
        });
        sent.push(user._id);
    }

    invitationsChanged(io, [sender._id, ...sent]);
    return sent.length;
};

const addMember = async (io, group, userId) => {
    if (group.members.length >= MAX_MEMBERS) throw new ApiError(400, "This group is full");
    await Conversation.updateOne(
        { _id: group._id },
        { $addToSet: { members: userId }, $pull: { joinRequests: userId } }
    );
    await Invitation.updateMany({ conversation: group._id, to: userId, status: "pending" }, { status: "accepted" });
    const members = [...group.members.map(String), String(userId)];
    groupsChanged(io, members, group._id);
    invitationsChanged(io, [userId]);
};

const destroyGroup = async (io, group) => {
    const media = await Message.find({ conversationId: group._id, media: { $ne: null } }).select("media");
    await Message.deleteMany({ conversationId: group._id });
    for (const item of media) await releaseMedia(item.media, item._id);

    const invited = await Invitation.find({ conversation: group._id }).select("from to");
    await Promise.all([
        Invitation.deleteMany({ conversation: group._id }),
        Notification.deleteMany({ $or: [{ conversationId: group._id }, { groupId: group._id }] }),
        ChatSetting.deleteMany({ conversation: group._id }),
        Conversation.deleteOne({ _id: group._id }),
    ]);
    await removeStoredFile(group.groupImage);

    groupsChanged(io, group.members, group._id);
    invitationsChanged(io, invited.flatMap((item) => [item.from, item.to]));
};

const removeFromGroup = async (io, group, userId) => {
    const remaining = group.members.filter((id) => String(id) !== String(userId));
    if (!remaining.length) return destroyGroup(io, group);

    let admins = group.admins.filter((id) => String(id) !== String(userId));
    if (!admins.length) admins = [remaining[0]];

    await Conversation.updateOne({ _id: group._id }, { members: remaining, admins });
    await Promise.all([
        ChatSetting.deleteOne({ conversation: group._id, user: userId }),
        Notification.deleteMany({ conversationId: group._id, recipient: userId }),
    ]);
    groupsChanged(io, [...remaining, userId], group._id);
    return null;
};

const getGroups = asyncHandler(async (req, res) => {
    const io = req.app.get("io");
    const groups = await Conversation.find({ members: req.user._id, isGroup: true });
    const data = await Promise.all(groups.map((group) => serializeGroup(io, group, req.user._id)));
    return ok(res, data);
});

const parseIds = (value) => {
    try {
        const list = Array.isArray(value) ? value : JSON.parse(value || "[]");
        return Array.isArray(list) ? list.slice(0, MAX_MEMBERS) : [];
    } catch {
        return [];
    }
};

const createGroup = asyncHandler(async (req, res) => {
    let name;
    let description;
    try {
        name = assertName(asTrimmedString(req.body.name));
        description = asTrimmedString(req.body.description).slice(0, 500);
    } catch (error) {
        if (req.file) await removeFile(req.file.path);
        throw error;
    }

    const io = req.app.get("io");
    const group = await Conversation.create({
        isGroup: true,
        groupName: name,
        groupDescription: description,
        groupImage: req.file ? await storeFile(req.file, AVATAR_OPTIONS) : null,
        members: [req.user._id],
        admins: [req.user._id],
        createdBy: req.user._id,
        inviteCode: crypto.randomBytes(12).toString("hex"),
    });

    await sendInvitations(io, group, req.user, parseIds(req.body.memberIds));
    groupsChanged(io, [req.user._id], group._id);
    return ok(res, await serializeGroup(io, group, req.user._id), "Group created", 201);
});

const updateGroup = asyncHandler(async (req, res) => {
    let group;
    try {
        group = await requireGroup(req.params.groupId, req.user._id);
        if (!canEditGroup(group, req.user._id)) throw new ApiError(403, "Only admins can edit this group");
        if (req.body.name !== undefined) group.groupName = assertName(asTrimmedString(req.body.name));
    } catch (error) {
        if (req.file) await removeFile(req.file.path);
        throw error;
    }

    if (req.body.description !== undefined) {
        group.groupDescription = asTrimmedString(req.body.description).slice(0, 500);
    }

    const previousImage = group.groupImage;
    if (req.file) group.groupImage = await storeFile(req.file, AVATAR_OPTIONS);
    else if (req.body.removeImage === "true") group.groupImage = null;

    await group.save();
    if (previousImage !== group.groupImage) await removeStoredFile(previousImage);

    groupsChanged(req.app.get("io"), group.members, group._id);
    return ok(res, null, "Group updated");
});

const updatePermissions = asyncHandler(async (req, res) => {
    const group = await requireAdmin(req.params.groupId, req.user._id);
    if (["admins", "all"].includes(req.body.editPermission)) group.editPermission = req.body.editPermission;
    if (typeof req.body.approveJoin === "boolean") group.approveJoin = req.body.approveJoin;
    await group.save();
    groupsChanged(req.app.get("io"), group.members, group._id);
    return ok(res, null, "Permissions updated");
});

const inviteMembers = asyncHandler(async (req, res) => {
    const group = await requireGroup(req.params.groupId, req.user._id);
    if (!canEditGroup(group, req.user._id)) throw new ApiError(403, "Only admins can invite members");
    const count = await sendInvitations(req.app.get("io"), group, req.user, parseIds(req.body.userIds));
    return ok(res, { count }, "Invitations sent");
});

const getInvitations = asyncHandler(async (req, res) => {
    const load = (filter) =>
        Invitation.find(filter)
            .populate("conversation", "groupName groupImage groupDescription")
            .populate("from", "Username ProfileImage")
            .populate("to", "Username ProfileImage")
            .sort({ updatedAt: -1 })
            .limit(50);

    const [received, sent] = await Promise.all([
        load({ to: req.user._id, status: "pending" }),
        load({ from: req.user._id }),
    ]);
    return ok(res, { received, sent });
});

const respondInvitation = asyncHandler(async (req, res) => {
    const { invitationId } = req.params;
    const invitation = isObjectId(invitationId)
        ? await Invitation.findOne({ _id: invitationId, to: req.user._id, status: "pending" })
        : null;
    if (!invitation) throw new ApiError(404, "Invitation not found");

    const io = req.app.get("io");
    const group = await Conversation.findOne({ _id: invitation.conversation, isGroup: true });
    if (!group) throw new ApiError(404, "Group no longer exists");

    if (req.body.action === "accept") {
        await addMember(io, group, req.user._id);
    } else {
        invitation.status = "rejected";
        await invitation.save();
    }

    invitationsChanged(io, [req.user._id, invitation.from]);
    return ok(res, { conversationId: String(group._id) }, "Done");
});

const cancelInvitation = asyncHandler(async (req, res) => {
    const { invitationId } = req.params;
    const invitation = isObjectId(invitationId)
        ? await Invitation.findOneAndDelete({ _id: invitationId, from: req.user._id })
        : null;
    if (!invitation) throw new ApiError(404, "Invitation not found");
    invitationsChanged(req.app.get("io"), [invitation.from, invitation.to]);
    return ok(res, null, "Invitation removed");
});

const removeMember = asyncHandler(async (req, res) => {
    const group = await requireAdmin(req.params.groupId, req.user._id);
    const target = req.params.userId;
    if (target === String(req.user._id)) throw new ApiError(400, "Use leave group instead");
    if (!group.members.some((id) => String(id) === target)) throw new ApiError(404, "Member not found");
    await removeFromGroup(req.app.get("io"), group, target);
    return ok(res, null, "Member removed");
});

const setAdmin = asyncHandler(async (req, res) => {
    const group = await requireAdmin(req.params.groupId, req.user._id);
    const target = req.params.userId;
    if (!group.members.some((id) => String(id) === target)) throw new ApiError(404, "Member not found");

    const admins = group.admins.map(String).filter((id) => id !== target);
    if (req.body.admin === true) admins.push(target);
    if (!admins.length) throw new ApiError(400, "A group needs at least one admin");

    group.admins = admins;
    await group.save();
    groupsChanged(req.app.get("io"), group.members, group._id);
    return ok(res, null, "Admins updated");
});

const leaveGroup = asyncHandler(async (req, res) => {
    const group = await requireGroup(req.params.groupId, req.user._id);
    await removeFromGroup(req.app.get("io"), group, req.user._id);
    return ok(res, null, "You left the group");
});

const deleteGroup = asyncHandler(async (req, res) => {
    const group = await requireAdmin(req.params.groupId, req.user._id);
    await destroyGroup(req.app.get("io"), group);
    return ok(res, null, "Group deleted");
});

const resetInviteLink = asyncHandler(async (req, res) => {
    const group = await requireAdmin(req.params.groupId, req.user._id);
    group.inviteCode = crypto.randomBytes(12).toString("hex");
    await group.save();
    groupsChanged(req.app.get("io"), group.members, group._id);
    return ok(res, null, "Invite link changed");
});

const findByCode = async (code) => {
    const group = await Conversation.findOne({ inviteCode: String(code), isGroup: true });
    if (!group) throw new ApiError(404, "This invite link is not valid");
    return group;
};

const previewByCode = asyncHandler(async (req, res) => {
    const group = await findByCode(req.params.code);
    const userId = String(req.user._id);
    return ok(res, {
        conversationId: String(group._id),
        name: group.groupName,
        image: group.groupImage,
        description: group.groupDescription,
        memberCount: group.members.length,
        approveJoin: group.approveJoin,
        isMember: group.members.some((id) => String(id) === userId),
        requested: group.joinRequests.some((id) => String(id) === userId),
    });
});

const joinByCode = asyncHandler(async (req, res) => {
    const group = await findByCode(req.params.code);
    const io = req.app.get("io");
    const conversationId = String(group._id);

    if (group.members.some((id) => String(id) === String(req.user._id))) {
        return ok(res, { conversationId, joined: true });
    }

    if (!group.approveJoin) {
        await addMember(io, group, req.user._id);
        return ok(res, { conversationId, joined: true });
    }

    if (!group.joinRequests.some((id) => String(id) === String(req.user._id))) {
        await Conversation.updateOne({ _id: group._id }, { $addToSet: { joinRequests: req.user._id } });
        await Promise.all(
            group.admins.map((adminId) =>
                pushNotification(io, adminId, req.user, {
                    type: "join_request",
                    groupId: group._id,
                    title: group.groupName,
                    text: `asked to join ${group.groupName}`,
                })
            )
        );
        groupsChanged(io, group.admins, group._id);
    }

    return ok(res, { conversationId, joined: false }, "Request sent");
});

const respondJoinRequest = asyncHandler(async (req, res) => {
    const group = await requireAdmin(req.params.groupId, req.user._id);
    const target = req.params.userId;
    if (!group.joinRequests.some((id) => String(id) === target)) throw new ApiError(404, "Request not found");

    const io = req.app.get("io");
    if (req.body.action === "accept") {
        await addMember(io, group, target);
        await pushNotification(io, target, req.user, {
            type: "group_info",
            groupId: group._id,
            title: group.groupName,
            text: `approved your request to join ${group.groupName}`,
        });
    } else {
        await Conversation.updateOne({ _id: group._id }, { $pull: { joinRequests: target } });
        groupsChanged(io, group.admins, group._id);
    }
    return ok(res, null, "Done");
});

module.exports = {
    getGroups,
    createGroup,
    updateGroup,
    updatePermissions,
    inviteMembers,
    getInvitations,
    respondInvitation,
    cancelInvitation,
    removeMember,
    setAdmin,
    leaveGroup,
    deleteGroup,
    resetInviteLink,
    previewByCode,
    joinByCode,
    respondJoinRequest,
};
