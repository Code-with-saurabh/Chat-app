import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { closeChat } from "../../../store/chatSlice.js";
import { openModal } from "../../../store/uiSlice.js";
import { lastSeenLabel } from "../../../Utilities/format.js";
import { mediaUrl } from "../../../Utilities/media.js";
import Avatar from "../../common/Avatar.jsx";
import ChatMenu from "../../Chat_Features/ChatMenu.jsx";
import { BackIcon, SearchIcon } from "../../common/Icons.jsx";

const groupStatus = (group, typingIds) => {
  const typing = group.members.filter((member) => typingIds.includes(member.id)).map((member) => member.username);
  if (typing.length) return `${typing.join(", ")} typing...`;
  return group.members.map((member) => member.username).join(", ");
};

function ChatHeader({ user, group, conversationId, onToggleSearch }) {
  const dispatch = useDispatch();
  const isTyping = useSelector((state) => state.users.typingIds.includes(user?.id));
  const groupTyping = useSelector((state) => state.groups.typing[group?.conversationId]);
  const title = group?.name || user?.username || "Chat";
  const image = group ? group.image : user?.profileImage;

  let status = "";
  if (group) status = groupStatus(group, groupTyping || []);
  else if (user) {
    status = isTyping ? "typing..." : user.isOnline ? "online" : lastSeenLabel(user.lastSeen);
    if (!isTyping && user.status) status = `${status} · ${user.status}`;
  }

  const openInfo = () => {
    if (group) dispatch(openModal({ name: "groupInfo", groupId: group.conversationId }));
    else if (user) dispatch(openModal({ name: "profile", userId: user.id }));
  };

  return (
    <div className="ChatInfo">
      <button type="button" className="icon-btn backToSidebar" onClick={() => dispatch(closeChat())} aria-label="Back to chats">
        <BackIcon />
      </button>

      {(user || group) && (
        <button type="button" className="avatarLink" title={`${title} - view profile`} aria-label={`View ${title}`} onClick={openInfo}>
          <Avatar key={image} src={mediaUrl(image)} alt={title} size={38} />
        </button>
      )}

      <span className="nameP" onClick={openInfo} style={{ cursor: "pointer" }}>
        <span className="nameP-text">{title}</span>
        {status && <span className={`online-Status ${isTyping || user?.isOnline ? "is-online" : ""}`}>{status}</span>}
      </span>

      <button type="button" className="icon-btn" onClick={onToggleSearch} aria-label="Search in conversation">
        <SearchIcon />
      </button>
      {conversationId && <ChatMenu conversationId={conversationId} isGroup={Boolean(group)} userId={user?.id} />}
    </div>
  );
}

export default ChatHeader;
