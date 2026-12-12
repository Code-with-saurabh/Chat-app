import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { closeChat } from "../../../store/chatSlice.js";
import { lastSeenLabel } from "../../../Utilities/format.js";
import { mediaUrl } from "../../../Utilities/media.js";
import Avatar from "../../common/Avatar.jsx";
import { BackIcon, SearchIcon } from "../../common/Icons.jsx";

function ChatHeader({ user, onToggleSearch }) {
  const dispatch = useDispatch();
  const isTyping = useSelector((state) => state.users.typingIds.includes(user?.id));
  const status = isTyping ? "typing..." : user?.isOnline ? "online" : lastSeenLabel(user?.lastSeen);

  return (
    <div className="ChatInfo">
      <button type="button" className="icon-btn backToSidebar" onClick={() => dispatch(closeChat())} aria-label="Back to chats">
        <BackIcon />
      </button>

      {user && <Avatar key={user.profileImage} src={mediaUrl(user.profileImage)} alt={user.username} size={38} />}

      <span className="nameP">
        <span className="nameP-text">{user?.username || "Chat"}</span>
        {user && <span className={`online-Status ${isTyping || user.isOnline ? "is-online" : ""}`}>{status}</span>}
      </span>

      <button type="button" className="icon-btn" onClick={onToggleSearch} aria-label="Search in conversation">
        <SearchIcon />
      </button>
    </div>
  );
}

export default ChatHeader;
