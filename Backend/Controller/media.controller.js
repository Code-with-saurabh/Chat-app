const Message = require("../models/messageSchema.models");
const ApiResponse = require("../Utilities/ApiResponse");
const ApiError = require("../Utilities/ApiError");
const asyncHandler = require("../Utilities/AsyncHandler");
const { requireMemberConversation } = require("../Utilities/membership");
const { storeFile, removeFile } = require("../Utilities/storage");
const { expiryFor } = require("../Utilities/chat");
const { asTrimmedString, isObjectId } = require("../Utilities/validators");
const { getMessageType } = require("../Middleware/MediaUpload.middleware");
const { deliverMessage } = require("../Sockets/deliver");
const { MAX_TEXT_LENGTH } = require("../config/limits");

const sendMediaMessage = asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, "File is required");

    const caption = asTrimmedString(req.body.text);
    let conversation;

    try {
        conversation = await requireMemberConversation(req.params.conversationId, req.user._id);
        if (caption.length > MAX_TEXT_LENGTH) throw new ApiError(400, "Caption is too long");
    } catch (error) {
        await removeFile(req.file.path);
        throw error;
    }

    const replyTo = String(req.body.replyTo || "");
    const parent = isObjectId(replyTo)
        ? await Message.exists({ _id: replyTo, conversationId: conversation._id })
        : null;

    const message = new Message({
        conversationId: conversation._id,
        sender: req.user._id,
        text: caption || undefined,
        fileName: req.file.originalname.slice(0, 200),
        media: await storeFile(req.file),
        messageType: getMessageType(req.file.mimetype),
        replyTo: parent?._id || null,
        expiresAt: expiryFor(conversation),
    });

    const data = await deliverMessage(req.app.get("io"), conversation, message, req.user);

    return res.status(201).json(new ApiResponse(201, data, "Message sent"));
});

module.exports = { sendMediaMessage };
