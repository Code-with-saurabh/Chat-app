const fs = require("fs");
const mongoose = require("mongoose");
const config = require("../config/env");
const Message = require("../models/messageSchema.models");
const Conversation = require("../models/conversationSchema.models");
const ApiResponse = require("../Utilities/ApiResponse");
const ApiError = require("../Utilities/ApiError");
const asyncHandler = require("../Utilities/AsyncHandler");
const { uploadOnCloudinary } = require("../Utilities/Cloudinary");
const { getMessageType } = require("../Middleware/MediaUpload.middleware");
const { deliverMessage } = require("../Sockets/deliver");

const removeFile = (filePath) => fs.promises.unlink(filePath).catch(() => {});

// Uses Cloudinary when it is configured, otherwise keeps the file on this server.
const storeFile = async (file) => {
    const { cloudName, apiKey, apiSecret } = config.cloudinary;
    if (!cloudName || !apiKey || !apiSecret) return `/uploads/media/${file.filename}`;

    const uploaded = await uploadOnCloudinary(file.path);
    if (!uploaded) throw new ApiError(502, "File upload failed");
    return uploaded.secure_url;
};

const sendMediaMessage = asyncHandler(async (req, res) => {
    const { conversationId } = req.params;
    if (!req.file) throw new ApiError(400, "File is required");

    const conversation = mongoose.isValidObjectId(conversationId)
        ? await Conversation.findById(conversationId)
        : null;
    const isMember = conversation?.members.some(
        (member) => member.toString() === req.user._id.toString()
    );

    if (!isMember) {
        await removeFile(req.file.path);
        throw new ApiError(403, "You are not part of this conversation");
    }

    const message = await Message.create({
        conversationId,
        sender: req.user._id,
        media: await storeFile(req.file),
        messageType: getMessageType(req.file.mimetype),
    });

    await deliverMessage(req.app.get("io"), conversation, message, req.user);

    return res.status(201).json(new ApiResponse(201, message, "Message sent"));
});

module.exports = { sendMediaMessage };
