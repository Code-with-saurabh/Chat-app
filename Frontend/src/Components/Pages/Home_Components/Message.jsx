import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./Message.css";
import "../../Chat_Features/features.css";
import MessageMedia from "./MessageMedia.jsx";
import ContextMenu from "../../common/ContextMenu.jsx";
import Modal from "../../common/Modal.jsx";
import { highlightMessage, removeMessage, setNotice, setReplyingTo } from "../../../store/chatSlice.js";
import { openModal } from "../../../store/uiSlice.js";
import { socket } from "../../../socket.js";
import { MAX_TEXT_LENGTH } from "../../../constants/limits.js";
import { formatTime } from "../../../Utilities/format.js";
import { previewText } from "../../../Utilities/media.js";
import { tokenizeText, hrefFor } from "../../../Utilities/linkify.js";
import {
  CopyIcon,
  EditIcon,
  ForwardIcon,
  MoreIcon,
  PinIcon,
  ReplyIcon,
  StarIcon,
  TickIcon,
  TrashIcon,
} from "../../common/Icons.jsx";
import { useSendMessage } from "../../../hooks/useSendMessage.js";

const LONG_TEXT = 700;
const REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
const LONG_PRESS_MS = 500;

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
  const [deleting, setDeleting] = useState(false);
  const pressTimer = useRef(null);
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

  const openMenuAt = (x, y) => !status && draft === null && setMenu({ x, y });

  const openFromButton = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    openMenuAt(isOwner ? rect.right - 230 : rect.left, rect.bottom + 4);
  };

  const openFromContext = (event) => {
    if (status || draft !== null || event.target.closest("a")) return;
    event.preventDefault();
    openMenuAt(event.clientX, event.clientY);
  };

  const startPress = (event) => {
    if (event.pointerType !== "touch") return;
    const { clientX, clientY } = event;
    pressTimer.current = setTimeout(() => openMenuAt(clientX, clientY), LONG_PRESS_MS);
  };
  const cancelPress = () => clearTimeout(pressTimer.current);

  const react = (emoji) => () => request("reactMessage", { messageId: _id, emoji });
  const remove = (scope) => {
    setDeleting(false);
    request("deleteMessage", { messageId: _id, scope });
  };
  const reply = () =>
    dispatch(setReplyingTo({ _id, text, sender: message.sender, messageType: message.messageType, isDeleted }));

  const isLong = text.length > LONG_TEXT;
  const visibleText = isLong && !expanded ? `${text.slice(0, LONG_TEXT)}...` : text;
  const delivery = deliveryState(message, recipients);
  const myReaction = reactions.find((item) => item.user === me)?.emoji;
  const grouped = reactions.reduce((all, item) => ({ ...all, [item.emoji]: (all[item.emoji] || 0) + 1 }), {});

  const reactionHeader = !isDeleted && (
    <div className="reactionRow">
      {REACTIONS.map((emoji) => (
        <button
          type="button"
          key={emoji}
          className={emoji === myReaction ? "selected" : ""}
          onClick={() => {
            setMenu(null);
            react(emoji)();
          }}
        >
          {emoji}
        </button>
      ))}
    </div>
  );

  const menuItems = [
    { label: "Reply", icon: <ReplyIcon size={17} />, onClick: reply, hidden: isDeleted },
    { label: "Copy", icon: <CopyIcon size={17} />, onClick: () => navigator.clipboard?.writeText(text), hidden: isDeleted || !text },
    { label: "Forward", icon: <ForwardIcon size={17} />, onClick: () => dispatch(openModal({ name: "forward", messageId: _id })), hidden: isDeleted },
    {
      label: message.isPinned ? "Unpin" : "Pin",
      icon: <PinIcon size={17} />,
      onClick: () => request("pinMessage", { messageId: _id }),
      hidden: isDeleted,
    },
    {
      label: message.isStarred ? "Unstar" : "Star",
      icon: <StarIcon size={17} filled={message.isStarred} />,
      onClick: () => request("starMessage", { messageId: _id }),
      hidden: isDeleted,
    },
    { label: "Edit", icon: <EditIcon size={17} />, onClick: () => setDraft(text), hidden: isDeleted || !isOwner || Boolean(media) },
    { separator: true },
    { label: "Delete", icon: <TrashIcon size={17} />, danger: true, onClick: () => setDeleting(true) },
  ];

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
              <span className="editHint">Enter to save · Esc to cancel</span>
            </div>
          ) : (
            <div
              className={`msgBubble ${isDeleted ? "deletedBubble" : ""}`}
              onContextMenu={openFromContext}
              onPointerDown={startPress}
              onPointerUp={cancelPress}
              onPointerLeave={cancelPress}
              onPointerCancel={cancelPress}
            >
              {senderName && <span className="senderName">{senderName}</span>}
              {message.isForwarded && !isDeleted && <span className="forwardTag"><ForwardIcon size={12} /> Forwarded</span>}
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
                {message.isStarred && <span className="metaIcon" aria-label="Starred"><StarIcon size={11} filled /></span>}
                {message.isPinned && <span className="metaIcon" aria-label="Pinned"><PinIcon size={11} /></span>}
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
                      {emoji} {count > 1 ? count : ""}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {!status && draft === null && (
            <button type="button" className="msgMenuBtn" aria-label="Message options" onClick={openFromButton}>
              <MoreIcon size={15} />
            </button>
          )}
        </div>
      </div>

      {menu && <ContextMenu x={menu.x} y={menu.y} items={menuItems} header={reactionHeader} onClose={() => setMenu(null)} />}

      {deleting && (
        <Modal
          title="Delete message?"
          size="sm"
          onClose={() => setDeleting(false)}
          footer={<button type="button" className="btn-ghost" onClick={() => setDeleting(false)}>Cancel</button>}
        >
          <div className="deleteChoices">
            {isOwner && !isDeleted && (
              <button type="button" className="deleteChoice danger" onClick={() => remove("everyone")}>
                <TrashIcon size={18} />
                <span>
                  Delete for everyone
                  <small>Everyone in the chat will see that it was deleted.</small>
                </span>
              </button>
            )}
            <button type="button" className="deleteChoice" onClick={() => remove("me")}>
              <TrashIcon size={18} />
              <span>
                Delete for me
                <small>Removes it from your device only.</small>
              </span>
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default React.memo(Message);
