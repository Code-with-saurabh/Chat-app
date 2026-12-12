import React from "react";
import { mediaUrl } from "../../../Utilities/media.js";
import { FileIcon, PlayIcon } from "../../common/Icons.jsx";

function MessageMedia({ message, onOpen }) {
  const src = mediaUrl(message.media);
  const open = () => onOpen(message._id);

  if (message.messageType === "image") {
    return (
      <button type="button" className="mediaThumb" onClick={open} aria-label="Open image">
        <img className="msgMedia" src={src} alt={message.fileName || "Shared image"} loading="lazy" />
      </button>
    );
  }

  if (message.messageType === "video") {
    return (
      <button type="button" className="mediaThumb" onClick={open} aria-label="Play video">
        <video className="msgMedia" src={src} preload="metadata" muted />
        <span className="playBadge"><PlayIcon size={22} /></span>
      </button>
    );
  }

  if (message.messageType === "audio") {
    return <audio className="msgAudio" src={src} controls preload="metadata" />;
  }

  return (
    <button type="button" className="msgFile" onClick={open}>
      <FileIcon size={22} />
      <span>{message.fileName || "Document"}</span>
    </button>
  );
}

export default MessageMedia;
