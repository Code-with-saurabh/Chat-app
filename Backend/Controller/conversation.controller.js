const Conversation = require("../models/conversationSchema.models");
const Message = require("../models/messageSchema.models");
const User = require("../models/userSchema.models");
const ApiResponse = require("../Utilities/ApiResponse");
const ApiError = require("../Utilities/ApiError");
const asyncHandler = require("../Utilities/AsyncHandler");
const { requireMemberConversation } = require("../Utilities/membership");
const { REPLY_FIELDS, visibleFilter, getClearedAt, toClientMessage } = require("../Utilities/chat");
const { isObjectId, asTrimmedString, escapeRegex } = require("../Utilities/validators");

const createOrGetConversation = asyncHandler(async (req, res) => {
    const senderId = req.user._id;
    const receiverId = String(req.body.receiverId || "");

    if (!isObjectId(receiverId) || receiverId === String(senderId) || !(await User.exists({ _id: receiverId }))) {
        throw new ApiError(400, "A valid receiverId is required");
    }

    const existing = await Conversation.findOne({
        members: { $all: [senderId, receiverId] },
        isGroup: false,
    });

    if (existing) {
        return res.status(200).json(new ApiResponse(200, existing, "Conversation exists"));
    }

    const conversation = await Conversation.create({ members: [senderId, receiverId] });

    return res.status(201).json(new ApiResponse(201, conversation, "Conversation created"));
});

const getMessagesByConversation = asyncHandler(async (req, res) => {
    const conversation = await requireMemberConversation(req.params.conversationId, req.user._id);
    const clearedAt = await getClearedAt(conversation._id, req.user._id);
    const messages = await Message.find(visibleFilter(conversation._id, req.user._id, clearedAt))
        .sort({ createdAt: 1 })
        .populate(REPLY_FIELDS);
    const data = messages.map((message) => toClientMessage(message, req.user._id));

    return res.status(200).json(new ApiResponse(200, data, "Messages fetched successfully"));
});

const searchMessages = asyncHandler(async (req, res) => {
    const conversation = await requireMemberConversation(req.params.conversationId, req.user._id);
    const query = asTrimmedString(req.query.q).slice(0, 100);

    if (!query) {
        throw new ApiError(400, "Search query is required");
    }

    const clearedAt = await getClearedAt(conversation._id, req.user._id);
    const messages = await Message.find({
        $and: [visibleFilter(conversation._id, req.user._id, clearedAt)],
        text: { $regex: escapeRegex(query), $options: "i" },
        isDeleted: false,
    })
        .sort({ createdAt: -1 })
        .limit(50);

    return res.status(200).json(new ApiResponse(200, messages, "Messages found"));
});

module.exports = { createOrGetConversation, getMessagesByConversation, searchMessages };
