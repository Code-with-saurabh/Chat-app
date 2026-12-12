import React from "react";
import { useSelector } from "react-redux";
import "./Chats.css";
import Avatar from "../../common/Avatar.jsx";
import { useOpenChat } from "../../../hooks/useOpenChat.js";
import { mediaUrl, previewText } from "../../../Utilities/media.js";
import { dayLabel, formatTime } from "../../../Utilities/format.js";

const lastTime = (message) => {
  if (!message?.createdAt) return "";
  const day = dayLabel(message.createdAt);
  return day === "Today" ? formatTime(message.createdAt) : day;
};

function Chats({ user }) {
  const openChat = useOpenChat();
  const isActive = useSelector((state) => state.chat.activeChat?.userId === user.id);
  const isTyping = useSelector((state) => state.users.typingIds.includes(user.id));
  const unreadCount = useSelector((state) => state.notification.unread[user.conversationId] || 0);

  return (
    <div className="Chats">
      <button type="button" className={`userChat ${isActive ? "active" : ""}`} onClick={() => openChat(user.id)}>
        <span className="avatarWrap">
          <Avatar key={user.profileImage} src={mediaUrl(user.profileImage)} alt={user.username} size={40} />
          {user.isOnline && <span className="onlineDot" role="img" aria-label="online" />}
        </span>

        <span className="userInfo">
          <span className="userName">{user.username}</span>
          <span className="lastTime">{lastTime(user.lastMessage)}</span>
          <span className={`lastMessage ${isTyping ? "is-typing" : ""}`}>
            {isTyping ? "typing..." : previewText(user.lastMessage) || "Start conversation..."}
          </span>
          {unreadCount > 0 && <span className="chatBadge">{unreadCount}</span>}
        </span>
      </button>
    </div>
  );
}

export default React.memo(Chats);
