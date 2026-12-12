import React, { useState } from 'react';
import './Message.css';
import { useDispatch } from 'react-redux';
import { deleteMessage, editMessage } from '../../../store/chatSlice.js';
import { socket } from '../../../socket.js';
import { MoreIcon } from '../../common/Icons.jsx';
import { mediaUrl } from '../../../Utilities/media.js';

function Message({ message, senderId, isOwner, timestamp, isDeleted, isEdited, messageId, media, messageType }) {
  const dispatch = useDispatch();
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message);

  const formatTimestamp = (timestamp) => {
    const messageDate = new Date(timestamp);
    if (isNaN(messageDate)) {
      return "Invalid time";
    }
    let hours = messageDate.getHours();
    const minutes = messageDate.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12;
    hours = hours ? hours : 12;
    const minutesFormatted = minutes < 10 ? `0${minutes}` : minutes;

    return `${hours}:${minutesFormatted} ${ampm}`;
  };

  const handleDelete = () => {
    dispatch(deleteMessage({ messageId }));
    socket.emit("deleteMessage", { messageId });
    setShowMenu(false);
  };

  const handleEdit = () => {
    if (editText.trim() && editText !== message) {
      dispatch(editMessage({ messageId, text: editText }));
      socket.emit("editMessage", { messageId, text: editText });
    }
    setIsEditing(false);
    setShowMenu(false);
  };

  const handleEditKeyDown = (e) => {
    if (e.key === "Enter") {
      handleEdit();
    } else if (e.key === "Escape") {
      setIsEditing(false);
      setEditText(message);
    }
  };

  const time = (
    <span className="timestamp">{timestamp ? formatTimestamp(timestamp) : ""}</span>
  );

  const src = mediaUrl(media);

  const renderContent = () => {
    if (!src) return <p>{message}</p>;
    if (messageType === "image") {
      return (
        <a href={src} target="_blank" rel="noreferrer">
          <img className="msgMedia" src={src} alt="Shared attachment" loading="lazy" />
        </a>
      );
    }
    if (messageType === "video") {
      return <video className="msgMedia" src={src} controls preload="metadata" />;
    }
    if (messageType === "audio") {
      return <audio className="msgAudio" src={src} controls preload="metadata" />;
    }
    return (
      <a className="msgFile" href={src} target="_blank" rel="noreferrer">
        📄 Document
      </a>
    );
  };

  return (
    <div className={isOwner ? "Owner" : "Message"}>
      <div className="messageRow">
        <div className="messageContenet">
          {isDeleted ? (
            <div className="msgBubble deletedBubble">
              <p className="deletedMsg">{message}</p>
              {time}
            </div>
          ) : isEditing ? (
            <div className="editInput">
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={handleEditKeyDown}
                onBlur={handleEdit}
                autoFocus
              />
            </div>
          ) : (
            <div className="msgBubble">
              {renderContent()}
              <span className="msgMeta">
                {isEdited && <span className="editedTag">edited</span>}
                {time}
              </span>
            </div>
          )}
          {isOwner && !isDeleted && (
            <div className="msgActions">
              <button type="button" className="msgMenuBtn" aria-label="Message options" onClick={() => setShowMenu(!showMenu)}>
                <MoreIcon size={15} />
              </button>
              {showMenu && (
                <div className="msgMenu">
                  {!media && (
                    <button onClick={() => { setIsEditing(true); setShowMenu(false); }}>Edit</button>
                  )}
                  <button onClick={handleDelete}>Delete</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Message;
