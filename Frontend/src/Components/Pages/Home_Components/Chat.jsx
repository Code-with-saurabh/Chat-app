import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "../../../Utilities/axios.js";
import { ENDPOINTS } from "../../../constants/api.js";
import { setBlocked } from "../../../store/settingsSlice.js";
import { setNotice } from "../../../store/chatSlice.js";
import "./Chat.css";
import ChatHeader from "./ChatHeader.jsx";
import ConversationSearch from "./ConversationSearch.jsx";
import Messages from "./Messages.jsx";
import PinnedBar from "./PinnedBar.jsx";
import { mediaUrl } from "../../../Utilities/media.js";
import Input from "./input.jsx";
import MediaPreview from "../../Media/MediaPreview.jsx";
import MediaViewer from "../../Media/MediaViewer.jsx";
import Logo from "../../common/Logo.jsx";
import { useAttachments } from "../../../hooks/useAttachments.js";

function Conversation({ activeChat }) {
  const dispatch = useDispatch();
  const isBlocked = useSelector((state) => Boolean(activeChat.userId) && state.settings.blocked.includes(activeChat.userId));
  const user = useSelector((state) => state.users.list.find((item) => item.id === activeChat.userId));
  const messages = useSelector((state) => state.chat.messages);
  const isTyping = useSelector((state) => state.users.typingIds.includes(activeChat.userId));
  const [showSearch, setShowSearch] = useState(false);
  const [viewerId, setViewerId] = useState(null);
  const [dragging, setDragging] = useState(false);
  const { attachments, error, setError, addFiles, removeAttachment, setCaption, clearAttachments } = useAttachments();

  const { conversationId } = activeChat;
  const group = useSelector((state) =>
    activeChat.isGroup ? state.groups.list.find((item) => item.conversationId === conversationId) : null
  );
  const wallpaper = useSelector((state) => state.settings.chats[conversationId]?.wallpaper || "");
  const isImageWallpaper = wallpaper.startsWith("/") || wallpaper.startsWith("http");
  const wallpaperClass = wallpaper && !isImageWallpaper ? `wp-${wallpaper}` : "";
  const wallpaperStyle = isImageWallpaper
    ? { backgroundImage: `url("${mediaUrl(wallpaper)}")`, backgroundSize: "cover", backgroundPosition: "center" }
    : undefined;
  const mediaItems = messages.filter((message) => message.media && !message.isDeleted);

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (conversationId) addFiles(event.dataTransfer.files);
  };

  const handleDragOver = (event) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setDragging(true);
  };

  return (
    <div
      className={`Chat ${dragging ? "dragging" : ""} ${wallpaperClass}`}
      style={wallpaperStyle}
      onDragOver={handleDragOver}
      onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget) && setDragging(false)}
      onDrop={handleDrop}
    >
      <ChatHeader
        user={user}
        group={group}
        conversationId={conversationId}
        onToggleSearch={() => setShowSearch(!showSearch)}
      />

      {showSearch && conversationId && (
        <ConversationSearch conversationId={conversationId} username={user?.username} members={group?.members} onClose={() => setShowSearch(false)} />
      )}

      <PinnedBar />

      <Messages onOpenMedia={setViewerId} />

      {isTyping && (
        <div className="typingBubble" role="status" aria-label="typing">
          <span />
          <span />
          <span />
        </div>
      )}

      {error && attachments.length === 0 && <p className="chatNotice">{error}</p>}

      {isBlocked && (
        <div className="blockedBar" role="status">
          <span>You blocked this contact.</span>
          <button
            type="button"
            className="btn-ghost"
            onClick={() =>
              api
                .delete(ENDPOINTS.USERS.BLOCK(activeChat.userId))
                .then((res) => dispatch(setBlocked(res.data.data.blocked)))
                .catch(() => dispatch(setNotice("Could not unblock this contact.")))
            }
          >
            Unblock
          </button>
        </div>
      )}

      {conversationId && !isBlocked && (
        <Input conversationId={conversationId} receiverId={activeChat.userId} members={group?.members} onFiles={addFiles} />
      )}

      {attachments.length > 0 && (
        <MediaPreview
          conversationId={conversationId}
          attachments={attachments}
          error={error}
          setError={setError}
          addFiles={addFiles}
          removeAttachment={removeAttachment}
          setCaption={setCaption}
          onClose={clearAttachments}
        />
      )}

      {viewerId && (
        <MediaViewer items={mediaItems} activeId={viewerId} onChange={setViewerId} onClose={() => setViewerId(null)} />
      )}
    </div>
  );
}

function Chat() {
  const activeChat = useSelector((state) => state.chat.activeChat);

  if (!activeChat) {
    return (
      <div className="Chat">
        <div className="noChatSelected">
          <Logo size={72} />
          <p>Select a user to start chatting...</p>
        </div>
      </div>
    );
  }

  return <Conversation key={activeChat.userId || activeChat.conversationId} activeChat={activeChat} />;
}

export default Chat;
