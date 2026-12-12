const Conversation = require("../models/conversationSchema.models");
const ApiError = require("./ApiError");
const { isObjectId } = require("./validators");

const findMemberConversation = async (conversationId, userId) => {
    if (!isObjectId(String(conversationId))) return null;
    return Conversation.findOne({ _id: conversationId, members: userId });
};

const requireMemberConversation = async (conversationId, userId) => {
    const conversation = await findMemberConversation(conversationId, userId);
    if (!conversation) {
        throw new ApiError(403, "You are not part of this conversation");
    }
    return conversation;
};

module.exports = { findMemberConversation, requireMemberConversation };
