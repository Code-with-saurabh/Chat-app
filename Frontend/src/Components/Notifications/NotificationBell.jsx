import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./NotificationBell.css";
import api from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { markRead, selectUnreadCount } from "../../store/notificationSlice.js";
import { useOpenNotification } from "../../hooks/useOpenChat.js";
import { notificationTitle } from "../../Utilities/notificationRules.js";
import { mediaUrl, previewText } from "../../Utilities/media.js";
import { requestNotificationPermission } from "../../Utilities/desktopNotification.js";
import { dayLabel, formatTime } from "../../Utilities/format.js";
import Avatar from "../common/Avatar.jsx";
import { BellIcon } from "../common/Icons.jsx";

const NotificationBell = () => {
  const dispatch = useDispatch();
  const openTarget = useOpenNotification();
  const [open, setOpen] = useState(false);
  const items = useSelector((state) => state.notification.items);
  const unreadCount = useSelector(selectUnreadCount);

  const markAllRead = () => {
    dispatch(markRead(null));
    api.put(ENDPOINTS.MESSAGES.MARK_READ).catch((error) => console.error("Mark read error:", error));
  };

  const openNotification = (notification) => {
    setOpen(false);
    openTarget(notification);
  };

  return (
    <div className="notifications">
      <button type="button" className="icon-btn" onClick={() => {
          requestNotificationPermission();
          setOpen(!open);
        }} aria-label="Notifications">
        {unreadCount > 0 && <span className="badge">{unreadCount > 99 ? "99+" : unreadCount}</span>}
        <BellIcon />
      </button>

      {open && (
        <>
          <div className="notifBackdrop" onClick={() => setOpen(false)} />
          <div className="notifPanel">
            <div className="notifHeader">
              <span>Notifications</span>
              <button type="button" onClick={markAllRead}>Mark all read</button>
            </div>
            <div className="notifList">
              {items.length === 0 && <p className="notifEmpty">No notifications</p>}
              {items.map((item) => (
                <button
                  type="button"
                  key={item._id}
                  className={`notifItem ${item.isRead ? "" : "unread"}`}
                  onClick={() => openNotification(item)}
                  disabled={!item.sender}
                >
                  <Avatar src={mediaUrl(item.sender?.ProfileImage)} alt={item.sender?.Username} size={32} />
                  <span className="notifContent">
                    <span className="notifSender">{notificationTitle(item)}</span>
                    <span className="notifText">{item.text || previewText(item.messageId) || "sent you a message"}</span>
                    <span className="notifTime">{dayLabel(item.createdAt)}, {formatTime(item.createdAt)}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
