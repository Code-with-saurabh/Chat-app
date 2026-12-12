import React, { useEffect, useState, useRef } from "react";
import "./Chat.css";
import Messages from "./Messages.jsx";
import Input from "./input.jsx";
import { useSelector, useDispatch } from "react-redux";
import { markConversationRead } from "../../../store/notificationSlice.js";
import { setActiveConversation, updateActiveUserStatus } from "../../../store/chatSlice.js";
import { socket } from "../../../socket.js";
import axios from "../../../Utilities/axios.js";
import { ENDPOINTS } from "../../../constants/api.js";
import Avatar from "../../common/Avatar.jsx";
import { BackIcon, BellIcon, CloseIcon, SearchIcon } from "../../common/Icons.jsx";

function Chat() {
  const dispatch = useDispatch();
  const [isTyping, setIsTyping] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const searchTimeoutRef = useRef(null);

  const unreadCount = useSelector(
    (state) => state.notification.unreadCount
  );
  const activeConversation = useSelector(
    (state) => state.chat.activeConversation,
  );
  const currentUser = sessionStorage.getItem("id");
  const otherUserId = activeConversation?.members
    ?.map(String)
    .find((id) => id !== currentUser);

  useEffect(() => {
    if (activeConversation?._id) {
      dispatch(markConversationRead(activeConversation._id));
      axios
        .put(ENDPOINTS.MESSAGES.MARK_READ, { conversationId: activeConversation._id })
        .catch((err) => console.error("Mark read error:", err));
    }
    setIsTyping(false);
    setShowSearch(false);
    setSearchQuery("");
    setSearchResults([]);
    setShowNotifications(false);
  }, [activeConversation?._id]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await axios.get(
          `${ENDPOINTS.MESSAGES.SEARCH(activeConversation._id)}?q=${encodeURIComponent(query)}`
        );
        setSearchResults(res.data.data || []);
      } catch (err) {
        console.error("Search error:", err);
      }
    }, 300);
  };

  const fetchNotifications = async () => {
    setNotifLoading(true);
    try {
      const res = await axios.get(ENDPOINTS.MESSAGES.NOTIFICATIONS);
      setNotifications(res.data.data?.notifications || []);
    } catch (err) {
      console.error("Notifications error:", err);
    } finally {
      setNotifLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await axios.put(ENDPOINTS.MESSAGES.MARK_READ);
      dispatch(markConversationRead("all"));
    } catch (err) {
      console.error("Mark read error:", err);
    }
  };

  const toggleNotifications = () => {
    if (!showNotifications) {
      fetchNotifications();
    }
    setShowNotifications(!showNotifications);
  };

  useEffect(() => {
    const handleTyping = ({ senderId }) => {
      if (senderId === otherUserId) {
        setIsTyping(true);
      }
    };

    const handleStopTyping = ({ senderId }) => {
      if (senderId === otherUserId) {
        setIsTyping(false);
      }
    };

    const handleUserOnline = ({ userId }) => {
      dispatch(updateActiveUserStatus({ userId, isOnline: true }));
    };

    const handleUserOffline = ({ userId, lastSeen }) => {
      dispatch(updateActiveUserStatus({ userId, isOnline: false, lastSeen }));
    };

    socket.on("userTyping", handleTyping);
    socket.on("userStopTyping", handleStopTyping);
    socket.on("userOnline", handleUserOnline);
    socket.on("userOffline", handleUserOffline);

    return () => {
      socket.off("userTyping", handleTyping);
      socket.off("userStopTyping", handleStopTyping);
      socket.off("userOnline", handleUserOnline);
      socket.off("userOffline", handleUserOffline);
    };
  }, [otherUserId, dispatch]);

  const getLastSeen = (lastSeen) => {
    if (!lastSeen) return "offline";

    const date = new Date(lastSeen);
    const today = new Date();

    const isToday = date.toDateString() === today.toDateString();

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const isYesterday = date.toDateString() === yesterday.toDateString();

    const time = date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (isToday) {
      return `last seen today at ${time}`;
    }

    if (isYesterday) {
      return `last seen yesterday at ${time}`;
    }

    return `last seen ${date.toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
    })}`;
  };

  return (
    <div className="Chat">
      <div className="ChatInfo">
        <button
          type="button"
          className="icon-btn backToSidebar"
          onClick={() => dispatch(setActiveConversation(null))}
          aria-label="Back to chats"
        >
          <BackIcon />
        </button>

        {activeConversation && (
          <Avatar
            src={activeConversation.profileImage}
            alt={activeConversation.groupName || activeConversation.username || "Chat"}
            size={38}
          />
        )}

        <span className="nameP">
          <span className="nameP-text">
            {activeConversation?.groupName ||
              activeConversation?.username ||
              "Chat"}
          </span>
          {activeConversation && (
            <span className={`online-Status ${isTyping || activeConversation.online ? "is-online" : ""}`}>
              {isTyping
                ? "typing..."
                : activeConversation.online
                  ? "online"
                  : getLastSeen(activeConversation.lastSeen)}
            </span>
          )}
        </span>

        <div className="ChatIcon">
          <button type="button" className="icon-btn searchBtn" onClick={() => setShowSearch(!showSearch)} aria-label="Search in conversation">
            <SearchIcon />
          </button>

          <button type="button" className="icon-btn notification" onClick={toggleNotifications} aria-label="Notifications">
            {unreadCount > 0 && (
              <span className="badge">{unreadCount}</span>
            )}
            <BellIcon />
          </button>

          {showNotifications && (
            <div className="notifPanel">
              <div className="notifHeader">
                <span>Notifications</span>
                <button onClick={markAllRead}>Mark all read</button>
              </div>
              <div className="notifList">
                {notifLoading ? (
                  <p className="notifEmpty">Loading...</p>
                ) : notifications.length === 0 ? (
                  <p className="notifEmpty">No notifications</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n._id} className={`notifItem ${!n.isRead ? "unread" : ""}`}>
                      <Avatar src={n.sender?.ProfileImage} alt={n.sender?.Username} size={32} />
                      <div className="notifContent">
                        <span className="notifSender">{n.sender?.Username}</span>
                        <span className="notifType">{n.type === "message" ? "sent you a message" : "sent a friend request"}</span>
                        <span className="notifTime">{new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {showSearch && (
        <div className="searchBar">
          <input
            type="text"
            placeholder="Search in conversation..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            autoFocus
          />
          <button type="button" className="icon-btn searchClose" aria-label="Close search" onClick={() => { setShowSearch(false); setSearchQuery(""); setSearchResults([]); }}>
            <CloseIcon size={15} />
          </button>
          {searchResults.length > 0 && (
            <div className="searchResults">
              {searchResults.map((msg) => (
                <div key={msg._id} className="searchResultItem">
                  <span className="searchResultSender">{msg.sender === currentUser ? "You" : activeConversation?.username}</span>
                  <span className="searchResultText">{msg.text}</span>
                  <span className="searchResultTime">{new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!activeConversation ? (
        <div className="noChatSelected">
          <p>Select a user to start chatting...</p>
        </div>
      ) : (
        <>
          <Messages />
          {isTyping && (
            <div className="typingBubble" role="status" aria-label="typing">
              <span />
              <span />
              <span />
            </div>
          )}
          <Input />
        </>
      )}
    </div>
  );
}

export default Chat;
