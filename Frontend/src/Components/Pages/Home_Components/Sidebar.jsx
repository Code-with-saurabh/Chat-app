import React, { useState, useEffect, useRef, useCallback } from "react";
import "./Sidebar.css";
import Search from "./Search.jsx";
import Chats from "./Chats.jsx";
import { useVirtualizer } from "@tanstack/react-virtual";
import axios from "../../../Utilities/axios.js";
import { useSelector } from "react-redux";
import { ENDPOINTS } from "../../../constants/api.js";
import { socket } from "../../../socket.js";
import { previewText } from "../../../Utilities/media.js";

function Sidebar() {
  const parentRef = useRef(null);
  const [users, setUsers] = useState([]);
  const [typingIds, setTypingIds] = useState([]);
  const refreshTimeoutRef = useRef(null);

  const conversationUnread = useSelector(
    (state) => state.notification.conversationUnread,
  );

  const handlaUsers = async () => {
    try {
      const res = await axios.get(ENDPOINTS.USERS.ALL);
      setUsers(res.data.data || []);
    } catch (error) {
      console.log("Error fetching users:", error);
    }
  };

  const debouncedRefresh = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }
    refreshTimeoutRef.current = setTimeout(() => {
      handlaUsers();
    }, 500);
  }, []);

  useEffect(() => {
    const handleMessage = () => {
      debouncedRefresh();
    };

    const handleUserOnline = ({ userId }) => {
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, isOnline: true } : u
      ));
    };

    const handleUserOffline = ({ userId, lastSeen }) => {
      setTypingIds((prev) => prev.filter((id) => id !== userId));
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, isOnline: false, lastSeen } : u
      ));
    };

    const handleTyping = ({ senderId }) => {
      setTypingIds((prev) => (prev.includes(senderId) ? prev : [...prev, senderId]));
    };

    const handleStopTyping = ({ senderId }) => {
      setTypingIds((prev) => prev.filter((id) => id !== senderId));
    };

    socket.on("userTyping", handleTyping);
    socket.on("userStopTyping", handleStopTyping);
    socket.on("receiveMessage", handleMessage);
    socket.on("userOnline", handleUserOnline);
    socket.on("userOffline", handleUserOffline);

    return () => {
      socket.off("userTyping", handleTyping);
      socket.off("userStopTyping", handleStopTyping);
      socket.off("receiveMessage", handleMessage);
      socket.off("userOnline", handleUserOnline);
      socket.off("userOffline", handleUserOffline);
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [debouncedRefresh]);

  const rowVirtualizer = useVirtualizer({
    count: users.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 70,
    overscan: 5,
  });

  useEffect(() => {
    handlaUsers();
  }, []);

  return (
    <div className="Sidebar">
      <Search />

      <div ref={parentRef} className="chatList">
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            position: "relative",
            width: "100%",
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const user = users[virtualRow.index];
            if (!user) return null;
            return (
              <div
                key={user.id}
                ref={rowVirtualizer.measureElement}
                data-index={virtualRow.index}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <Chats
                  username={user.username}
                  img={user.profileImage}
                  userId={user.id}
                  message={previewText(user.lastMessage)}
                  typing={typingIds.includes(user.id)}
                  unreadCount={conversationUnread[user.conversationId] || 0}
                  online={user.isOnline}
                  lastSeen={user.lastSeen}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default React.memo(Sidebar);
