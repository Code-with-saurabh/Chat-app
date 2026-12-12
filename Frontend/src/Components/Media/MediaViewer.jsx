import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./Media.css";
import { downloadFile, mediaUrl } from "../../Utilities/media.js";
import { dayLabel, formatTime } from "../../Utilities/format.js";
import { BackIcon, CloseIcon, DownloadIcon, NextIcon } from "../common/Icons.jsx";
import PdfFrame from "./PdfFrame.jsx";

const ViewerContent = ({ message, src, name }) => {
  const [zoomed, setZoomed] = useState(false);

  if (message.messageType === "image") {
    return (
      <img className={`viewerImage ${zoomed ? "zoomed" : ""}`} src={src} alt={name} onClick={() => setZoomed(!zoomed)} />
    );
  }
  if (message.messageType === "video") return <video className="previewMain" src={src} controls autoPlay />;
  if (message.messageType === "audio") return <audio src={src} controls autoPlay />;
  return <PdfFrame src={src} name={name} />;
};

const MediaViewer = ({ items, activeId, onChange, onClose }) => {
  const index = items.findIndex((item) => item._id === activeId);
  const message = items[index];
  const [failedId, setFailedId] = useState(null);

  const move = useCallback(
    (step) => {
      const next = items[index + step];
      if (next) onChange(next._id);
    },
    [items, index, onChange]
  );

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [move, onClose]);

  if (!message) return null;

  const src = mediaUrl(message.media);
  const name = message.fileName || src.split("/").pop();

  return createPortal(
    <div className="mediaOverlay" role="dialog" aria-modal="true" aria-label={name}>
      <header className="mediaBar">
        <button type="button" className="mediaButton" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
        <span className="mediaTitle">
          {name}
          <small>{dayLabel(message.createdAt)}, {formatTime(message.createdAt)}</small>
        </span>
        <button type="button" className="mediaButton" onClick={() => downloadFile(src, name).catch(() => setFailedId(message._id))} aria-label="Download">
          <DownloadIcon />
        </button>
      </header>

      <div className="mediaStage" onClick={(event) => event.target === event.currentTarget && onClose()}>
        <ViewerContent key={message._id} message={message} src={src} name={name} />
        {index > 0 && (
          <button type="button" className="mediaButton mediaPrev" onClick={() => move(-1)} aria-label="Previous">
            <BackIcon />
          </button>
        )}
        {index < items.length - 1 && (
          <button type="button" className="mediaButton mediaNext" onClick={() => move(1)} aria-label="Next">
            <NextIcon />
          </button>
        )}
      </div>

      {failedId === message._id && <p className="mediaError" role="alert">Download failed. Please try again.</p>}
      {message.text && <p className="mediaCaption">{message.text}</p>}
    </div>,
    document.body
  );
};

export default MediaViewer;
