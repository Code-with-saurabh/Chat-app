import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openModal } from "../../../store/uiSlice.js";
import "./Chats.css";
import Avatar from "../../common/Avatar.jsx";
import ChatActionsMenu from "../../Chat_Features/ChatActionsMenu.jsx";
import { BellOffIcon } from "../../common/Icons.jsx";
import { useOpenChat, useOpenGroup } from "../../../hooks/useOpenChat.js";
import { mediaUrl, previewText } from "../../../Utilities/media.js";
import { dayLabel, formatTime } from "../../../Utilities/format.js";

const LONG_PRESS_MS = 500;

const lastTime = (message) => {
  if (!message?.createdAt) return "";
  const day = dayLabel(message.createdAt);
  return day === "Today" ? formatTime(message.createdAt) : day;
};

function Chats({ item }) {
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  const openGroup = useOpenGroup();
  const { isGroup, id, conversationId, title, image, lastMessage, isOnline } = item;
  const [menu, setMenu] = useState(null);
  const pressTimer = useRef(null);
  const longPressed = useRef(false);
  const isActive = useSelector((state) =>
    isGroup ? state.chat.activeChat?.conversationId === conversationId : state.chat.activeChat?.userId === id
  );
  const isTyping = useSelector((state) =>
    isGroup ? Boolean(state.groups.typing[conversationId]?.length) : state.users.typingIds.includes(id)
  );
  const unreadCount = useSelector((state) => state.notification.unread[conversationId] || 0);
  const muted = useSelector((state) => Boolean(state.settings.chats[conversationId]?.muted));

  const cancelPress = () => clearTimeout(pressTimer.current);

  // Long-press (touch) opens the same menu as right-click.
  const startPress = (event) => {
    if (event.pointerType !== "touch" || !conversationId) return;
    longPressed.current = false;
    const { clientX, clientY } = event;
    pressTimer.current = setTimeout(() => {
      longPressed.current = true;
      setMenu({ x: clientX, y: clientY });
    }, LONG_PRESS_MS);
  };

  const handleContextMenu = (event) => {
    event.preventDefault();
    if (!conversationId) return;
    setMenu({ x: event.clientX, y: event.clientY });
  };

  const showProfile = (event) => {
    event.stopPropagation();
    dispatch(openModal(isGroup ? { name: "groupInfo", groupId: conversationId } : { name: "profile", userId: id }));
  };

  const handleClick = () => {
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }
    if (isGroup) openGroup(conversationId);
    else openChat(id);
  };

  return (
    <div className="Chats">
      <button
        type="button"
        className={`userChat ${isActive ? "active" : ""}`}
        title={lastMessage ? `${title}: ${previewText(lastMessage)}` : title}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onPointerDown={startPress}
        onPointerUp={cancelPress}
        onPointerLeave={cancelPress}
        onPointerCancel={cancelPress}
      >
        <span className="avatarWrap">
          <span
            role="button"
            tabIndex={0}
            className="avatarLink"
            title={`${title} - view profile`}
            aria-label={`View ${title}`}
            onClick={showProfile}
            onKeyDown={(event) => event.key === "Enter" && showProfile(event)}
          >
            <Avatar key={image} src={mediaUrl(image)} alt={title} size={40} />
          </span>
          {isOnline && <span className="onlineDot" role="img" aria-label="online" />}
        </span>

        <span className="userInfo">
          <span className="userName">{title}</span>
          <span className="lastTime">{lastTime(lastMessage)}</span>
          <span className={`lastMessage ${isTyping ? "is-typing" : ""}`}>
            {isTyping ? "typing..." : previewText(lastMessage) || (isGroup ? "Group" : "Start conversation...")}
          </span>
          <span className="rowBadges">
            {muted && <BellOffIcon size={14} />}
            {unreadCount > 0 && <span className={`chatBadge ${muted ? "muted" : ""}`}>{unreadCount}</span>}
          </span>
        </span>
      </button>
      {menu && conversationId && (
        <ChatActionsMenu conversationId={conversationId} isGroup={isGroup} userId={id} anchor={menu} onClose={() => setMenu(null)} />
      )}
    </div>
  );
}

export default React.memo(Chats);
