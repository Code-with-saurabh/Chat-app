import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./NotificationToast.css";
import { hideToast } from "../../store/notificationSlice.js";
import { useOpenChat } from "../../hooks/useOpenChat.js";
import { mediaUrl, previewText } from "../../Utilities/media.js";
import Avatar from "../common/Avatar.jsx";
import { CloseIcon } from "../common/Icons.jsx";

const TOAST_DURATION = 5000;

const NotificationToast = () => {
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  const toast = useSelector((state) => state.notification.toast);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => dispatch(hideToast()), TOAST_DURATION);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast?.sender) return null;

  const open = () => {
    dispatch(hideToast());
    openChat(toast.sender._id, toast.messageId?._id);
  };

  return (
    <div className="toast" role="status">
      <button type="button" className="toastBody" onClick={open}>
        <Avatar key={toast.sender.ProfileImage} src={mediaUrl(toast.sender.ProfileImage)} alt={toast.sender.Username} size={38} />
        <span className="toastText">
          <strong>{toast.sender.Username}</strong>
          <span>{previewText(toast.messageId) || "sent you a message"}</span>
        </span>
      </button>
      <button type="button" className="icon-btn" onClick={() => dispatch(hideToast())} aria-label="Dismiss">
        <CloseIcon size={13} />
      </button>
    </div>
  );
};

export default NotificationToast;
