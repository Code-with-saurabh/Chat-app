import React from "react";
import { useSelector } from "react-redux";
import "./Chats.css";
import Avatar from "../../common/Avatar.jsx";
import { useOpenChat, useOpenGroup } from "../../../hooks/useOpenChat.js";
import { mediaUrl, previewText } from "../../../Utilities/media.js";
import { dayLabel, formatTime } from "../../../Utilities/format.js";

const lastTime = (message) => {
  if (!message?.createdAt) return "";
  const day = dayLabel(message.createdAt);
  return day === "Today" ? formatTime(message.createdAt) : day;
};

function Chats({ item }) {
  const openChat = useOpenChat();
  const openGroup = useOpenGroup();
  const { isGroup, id, conversationId, title, image, lastMessage, isOnline } = item;
  const isActive = useSelector((state) =>
    isGroup ? state.chat.activeChat?.conversationId === conversationId : state.chat.activeChat?.userId === id
  );
  const isTyping = useSelector((state) =>
    isGroup ? Boolean(state.groups.typing[conversationId]?.length) : state.users.typingIds.includes(id)
  );
  const unreadCount = useSelector((state) => state.notification.unread[conversationId] || 0);
  const muted = useSelector((state) => Boolean(state.settings.chats[conversationId]?.muted));

  return (
    <div className="Chats">
      <button
        type="button"
        className={`userChat ${isActive ? "active" : ""}`}
        onClick={() => (isGroup ? openGroup(conversationId) : openChat(id))}
      >
        <span className="avatarWrap">
          <Avatar key={image} src={mediaUrl(image)} alt={title} size={40} />
          {isOnline && <span className="onlineDot" role="img" aria-label="online" />}
        </span>

        <span className="userInfo">
          <span className="userName">{title}{muted ? " 🔇" : ""}</span>
          <span className="lastTime">{lastTime(lastMessage)}</span>
          <span className={`lastMessage ${isTyping ? "is-typing" : ""}`}>
            {isTyping ? "typing..." : previewText(lastMessage) || (isGroup ? "Group" : "Start conversation...")}
          </span>
          {unreadCount > 0 && <span className="chatBadge">{unreadCount}</span>}
        </span>
      </button>
    </div>
  );
}

export default React.memo(Chats);
