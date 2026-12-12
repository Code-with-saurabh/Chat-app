import React, { useState } from "react";
import { useDispatch } from "react-redux";
import "./Message.css";
import MessageMedia from "./MessageMedia.jsx";
import { removeMessage, setNotice } from "../../../store/chatSlice.js";
import { socket } from "../../../socket.js";
import { MAX_TEXT_LENGTH } from "../../../constants/limits.js";
import { formatTime } from "../../../Utilities/format.js";
import { MoreIcon, TickIcon } from "../../common/Icons.jsx";
import { useSendMessage } from "../../../hooks/useSendMessage.js";

const LONG_TEXT = 700;

function Message({ message, isOwner, isHighlighted, onOpenMedia }) {
  const dispatch = useDispatch();
  const sendMessage = useSendMessage();
  const [showMenu, setShowMenu] = useState(false);
  const [draft, setDraft] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const { _id, text = "", media, isDeleted, isEdited, status, conversationId } = message;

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
    sendMessage(conversationId, text);
  };

  const run = (action) => () => {
    setShowMenu(false);
    action();
  };

  const isLong = text.length > LONG_TEXT;
  const visibleText = isLong && !expanded ? `${text.slice(0, LONG_TEXT)}...` : text;
  const hasMenu = !isDeleted && !status && (isOwner || text);
  const isSeen = Boolean(message.seenBy?.length);

  return (
    <div className={`${isOwner ? "Owner" : "Message"} ${isHighlighted ? "highlighted" : ""}`} onMouseLeave={() => setShowMenu(false)}>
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
              {media && !isDeleted && <MessageMedia message={message} onOpen={onOpenMedia} />}
              {(text || isDeleted) && (
                <p className={isDeleted ? "deletedMsg" : ""}>
                  {isDeleted ? "This message was deleted" : visibleText}
                  {isLong && !isDeleted && (
                    <button type="button" className="readMore" onClick={() => setExpanded(!expanded)}>
                      {expanded ? "Show less" : "Read more"}
                    </button>
                  )}
                </p>
              )}
              <span className="msgMeta">
                {isEdited && !isDeleted && <span className="editedTag">edited</span>}
                {status === "sending" && <span className="editedTag">sending...</span>}
                {status === "failed" && (
                  <button type="button" className="retryBtn" onClick={retry}>Not sent. Retry</button>
                )}
                <span className="timestamp">{formatTime(message.createdAt)}</span>
                {isOwner && !status && !isDeleted && (
                  <span className={`msgTicks ${isSeen ? "is-seen" : ""}`} role="img" aria-label={isSeen ? "Seen" : "Sent"}>
                    <TickIcon double={isSeen} />
                  </span>
                )}
              </span>
            </div>
          )}
          {hasMenu && (
            <div className="msgActions">
              <button type="button" className="msgMenuBtn" aria-label="Message options" onClick={() => setShowMenu(!showMenu)}>
                <MoreIcon size={15} />
              </button>
              {showMenu && (
                <div className="msgMenu">
                  {text && <button type="button" onClick={run(() => navigator.clipboard?.writeText(text))}>Copy</button>}
                  {isOwner && !media && <button type="button" onClick={run(() => setDraft(text))}>Edit</button>}
                  {isOwner && (
                    <button type="button" className="danger" onClick={run(() => request("deleteMessage", { messageId: _id }))}>
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default React.memo(Message);
