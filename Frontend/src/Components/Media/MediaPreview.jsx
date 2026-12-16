import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import "./Media.css";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { ACCEPTED_MEDIA, MAX_TEXT_LENGTH } from "../../constants/limits.js";
import { formatSize } from "../../Utilities/media.js";
import { addMessage, setReplyingTo } from "../../store/chatSlice.js";
import { CloseIcon, FileIcon, PlusIcon, SendIcon } from "../common/Icons.jsx";

const PreviewContent = ({ item }) => {
  if (item.kind === "image") return <img className="previewMain" src={item.url} alt={item.file.name} />;
  if (item.kind === "video") return <video className="previewMain" src={item.url} controls />;
  if (item.kind === "audio") return <audio src={item.url} controls />;
  return <iframe className="previewFrame" src={item.url} title={item.file.name} />;
};

const MediaPreview = ({ conversationId, attachments, error, setError, addFiles, removeAttachment, setCaption, onClose }) => {
  const dispatch = useDispatch();
  const replyingTo = useSelector((state) => state.chat.replyingTo);
  const [activeId, setActiveId] = useState(attachments[0]?.id);
  const [sending, setSending] = useState(false);
  const inputRef = useRef(null);
  const active = attachments.find((item) => item.id === activeId) || attachments[0];

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape" && !sending) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, sending]);

  const send = async () => {
    if (sending) return;
    setSending(true);
    setError("");

    for (const item of attachments) {
      const formData = new FormData();
      formData.append("text", item.caption);
      if (replyingTo) formData.append("replyTo", replyingTo._id);
      formData.append("file", item.file);

      try {
        const res = await api.post(ENDPOINTS.MESSAGES.MEDIA(conversationId), formData);
        dispatch(addMessage(res.data.data));
        removeAttachment(item.id);
        dispatch(setReplyingTo(null));
      } catch (requestError) {
        setError(errorMessage(requestError, "Could not send the file."));
        setSending(false);
        return;
      }
    }

    onClose();
  };

  if (!active) return null;

  return createPortal(
    <div className="mediaOverlay" role="dialog" aria-modal="true" aria-label="Preview before sending">
      <header className="mediaBar">
        <button type="button" className="mediaButton" onClick={onClose} disabled={sending} aria-label="Cancel">
          <CloseIcon />
        </button>
        <span className="mediaTitle">{active.file.name} · {formatSize(active.file.size)}</span>
      </header>

      <div className="mediaStage">
        {active.kind === "file" && <FileIcon size={40} />}
        <PreviewContent key={active.id} item={active} />
      </div>

      {error && <p className="mediaError" role="alert">{error}</p>}

      <div className="previewCaption">
        <input
          type="text"
          placeholder="Add a caption"
          aria-label="Caption"
          value={active.caption}
          maxLength={MAX_TEXT_LENGTH}
          onChange={(event) => setCaption(active.id, event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && send()}
          disabled={sending}
          autoFocus
        />
        <button type="button" className="previewSend" onClick={send} disabled={sending} aria-label="Send">
          {sending ? "Sending..." : <SendIcon />}
        </button>
      </div>

      <div className="previewStrip">
        {attachments.map((item) => (
          <div key={item.id} className={`previewThumb ${item.id === active.id ? "selected" : ""}`}>
            <button type="button" className="previewSelect" onClick={() => setActiveId(item.id)} aria-label={item.file.name}>
              {item.kind === "image" ? <img src={item.url} alt="" /> : <FileIcon />}
            </button>
            <button type="button" className="previewRemove" onClick={() => removeAttachment(item.id)} disabled={sending} aria-label="Remove">
              <CloseIcon size={11} />
            </button>
          </div>
        ))}
        <button type="button" className="previewThumb previewAdd" onClick={() => inputRef.current.click()} disabled={sending} aria-label="Add more">
          <PlusIcon />
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={ACCEPTED_MEDIA.join(",")}
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>
    </div>,
    document.body
  );
};

export default MediaPreview;
