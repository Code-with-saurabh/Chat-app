const User = require("../models/userSchema.models");

// True when either user has blocked the other.
const isBlockedBetween = async (userA, userB) => {
    const count = await User.countDocuments({
        $or: [
            { _id: userA, blockedUsers: userB },
            { _id: userB, blockedUsers: userA },
        ],
    });
    return count > 0;
};

// For a direct conversation, returns the blocked state against the other member (groups are never blocked).
const isConversationBlocked = async (conversation, userId) => {
    if (conversation.isGroup) return false;
    const other = conversation.members.find((id) => String(id) !== String(userId));
    return other ? isBlockedBetween(userId, other) : false;
};

module.exports = { isBlockedBetween, isConversationBlocked };
