import React, { useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import "./Message.css";
import "../../Chat_Features/features.css";
import MessageMedia from "./MessageMedia.jsx";
import { highlightMessage, removeMessage, setNotice, setReplyingTo } from "../../../store/chatSlice.js";
import { openModal } from "../../../store/uiSlice.js";
import { socket } from "../../../socket.js";
import { MAX_TEXT_LENGTH } from "../../../constants/limits.js";
import { formatTime } from "../../../Utilities/format.js";
import { previewText } from "../../../Utilities/media.js";
import { tokenizeText, hrefFor } from "../../../Utilities/linkify.js";
import { MoreIcon, TickIcon } from "../../common/Icons.jsx";
import { useSendMessage } from "../../../hooks/useSendMessage.js";

const LONG_TEXT = 700;
const REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
const MENU_WIDTH = 210;
const MENU_HEIGHT = 400;

const renderRichText = (value, names) =>
  tokenizeText(value, names).map((part, index) => {
    if (part.type === "mention") return <span key={index} className="mention">{part.value}</span>;
    if (part.type === "link") {
      return (
        <a key={index} className="msgLink" href={hrefFor(part.value)} target="_blank" rel="noopener noreferrer nofollow">
          {part.value}
        </a>
      );
    }
    return part.value;
  });

const deliveryState = (message, recipients) => {
  if (recipients > 0 && (message.seenBy?.length || 0) >= recipients) return "Read";
  if (recipients > 0 && (message.deliveredTo?.length || 0) >= recipients) return "Delivered";
  return "Sent";
};

function Message({ message, isOwner, isHighlighted, onOpenMedia, senderName, replyName, recipients, mentionNames }) {
  const dispatch = useDispatch();
  const sendMessage = useSendMessage();
  const me = useSelector((state) => state.user.id);
  const [menu, setMenu] = useState(null);
  const [draft, setDraft] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const { _id, text = "", media, isDeleted, isEdited, status, conversationId, replyTo, reactions = [] } = message;

  const request = (event, payload) => {
    socket.timeout(10000).emit(event, payload, (error, response) => {
      if (error || response?.error) dispatch(setNotice(response?.error || "Could not reach the server."));
    });
  };

  const saveEdit = () => {
    const next = draft.trim();
    if (next && next !== text) request("editMessage", { messageId: _id, text: next });
    setDraft(null);
  };

  const handleEditKey = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      saveEdit();
    }
    if (event.key === "Escape") setDraft(null);
  };

  const retry = () => {
    dispatch(removeMessage(_id));
    sendMessage(conversationId, text, replyTo);
  };

  const toggleMenu = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setMenu({
      left: Math.max(8, Math.min(rect.left, window.innerWidth - MENU_WIDTH - 8)),
      top: Math.max(8, Math.min(rect.bottom + 4, window.innerHeight - MENU_HEIGHT)),
    });
  };

  const run = (action) => () => {
    setMenu(null);
    action();
  };

  const react = (emoji) => run(() => request("reactMessage", { messageId: _id, emoji }));
  const remove = (scope) => run(() => request("deleteMessage", { messageId: _id, scope }));
  const reply = () =>
    dispatch(setReplyingTo({ _id, text, sender: message.sender, messageType: message.messageType, isDeleted }));

  const isLong = text.length > LONG_TEXT;
  const visibleText = isLong && !expanded ? `${text.slice(0, LONG_TEXT)}...` : text;
  const delivery = deliveryState(message, recipients);
  const myReaction = reactions.find((item) => item.user === me)?.emoji;
  const grouped = reactions.reduce((all, item) => ({ ...all, [item.emoji]: (all[item.emoji] || 0) + 1 }), {});

  const actions = [
    !isDeleted && ["Reply", reply],
    !isDeleted && ["Forward", () => dispatch(openModal({ name: "forward", messageId: _id }))],
    !isDeleted && text && ["Copy", () => navigator.clipboard?.writeText(text)],
    !isDeleted && [message.isStarred ? "Unstar" : "Star", () => request("starMessage", { messageId: _id })],
    !isDeleted && [message.isPinned ? "Unpin" : "Pin", () => request("pinMessage", { messageId: _id })],
    !isDeleted && isOwner && !media && ["Edit", () => setDraft(text)],
  ].filter(Boolean);

  return (
    <div className={`${isOwner ? "Owner" : "Message"} ${isHighlighted ? "highlighted" : ""}`}>
      <div className="messageRow">
        <div className="messageContenet">
          {draft !== null ? (
            <div className="editInput">
              <textarea
                value={draft}
                maxLength={MAX_TEXT_LENGTH}
                rows={3}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleEditKey}
                onBlur={saveEdit}
                autoFocus
              />
            </div>
          ) : (
            <div className={`msgBubble ${isDeleted ? "deletedBubble" : ""}`}>
              {senderName && <span className="senderName">{senderName}</span>}
              {message.isForwarded && !isDeleted && <span className="forwardTag">Forwarded</span>}
              {replyTo && !isDeleted && (
                <button type="button" className="replyQuote" onClick={() => dispatch(highlightMessage(replyTo._id))}>
                  <strong>{replyName}</strong>
                  <span>{replyTo.isDeleted ? "This message was deleted" : previewText(replyTo)}</span>
                </button>
              )}
              {media && !isDeleted && <MessageMedia message={message} onOpen={onOpenMedia} />}
              {(text || isDeleted) && (
                <p className={isDeleted ? "deletedMsg" : ""}>
                  {isDeleted ? "This message was deleted" : renderRichText(visibleText, mentionNames)}
                  {isLong && !isDeleted && (
                    <button type="button" className="readMore" onClick={() => setExpanded(!expanded)}>
                      {expanded ? "Show less" : "Read more"}
                    </button>
                  )}
                </p>
              )}
              <span className="msgMeta">
                {message.isStarred && <span className="editedTag" aria-label="Starred">★</span>}
                {message.isPinned && <span className="editedTag" aria-label="Pinned">📌</span>}
                {isEdited && !isDeleted && <span className="editedTag">edited</span>}
                {status === "sending" && <span className="editedTag">sending...</span>}
                {status === "failed" && (
                  <button type="button" className="retryBtn" onClick={retry}>Not sent. Retry</button>
                )}
                <span className="timestamp">{formatTime(message.createdAt)}</span>
                {isOwner && !status && !isDeleted && (
                  <span className={`msgTicks ${delivery === "Read" ? "is-seen" : ""}`} role="img" aria-label={delivery} title={delivery}>
                    <TickIcon double={delivery !== "Sent"} />
                  </span>
                )}
              </span>
              {reactions.length > 0 && !isDeleted && (
                <div className="reactionBar">
                  {Object.entries(grouped).map(([emoji, count]) => (
                    <button type="button" key={emoji} className={emoji === myReaction ? "mine" : ""} onClick={react(emoji)}>
                      {emoji} {count}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {!status && (
            <div className="msgActions">
              <button type="button" className="msgMenuBtn" aria-label="Message options" onClick={toggleMenu}>
                <MoreIcon size={15} />
              </button>
              {menu &&
                createPortal(
                  <>
                    <div className="popBackdrop" onClick={() => setMenu(null)} />
                    <div className="popMenu messageMenu" style={menu}>
                      {!isDeleted && (
                        <div className="reactionRow">
                          {REACTIONS.map((emoji) => (
                            <button type="button" key={emoji} className={emoji === myReaction ? "selected" : ""} onClick={react(emoji)}>
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                      {actions.map(([label, action]) => (
                        <button type="button" key={label} onClick={run(action)}>{label}</button>
                      ))}
                      <button type="button" className="danger" onClick={remove("me")}>Delete for me</button>
                      {isOwner && !isDeleted && (
                        <button type="button" className="danger" onClick={remove("everyone")}>Delete for everyone</button>
                      )}
                    </div>
                  </>,
                  document.body
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default React.memo(Message);
