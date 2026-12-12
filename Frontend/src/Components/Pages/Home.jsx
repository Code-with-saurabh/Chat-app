import React, { useEffect, Suspense, lazy } from "react";
import "./Home.css";
import { socket } from "../../socket.js";
import SidebarSkeleton from "../Skeleton/SidebarSkeleton.jsx";
import ChatSkeleton from "../Skeleton/ChatSkeleton.jsx";
import { addNotification, loadUnread } from "../../store/notificationSlice.js";
import axios from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { previewText } from "../../Utilities/media.js";
import { useDispatch, useSelector, useStore } from "react-redux";

import Navbar from "./Home_Components/Navbar.jsx";
import { ChatIcon } from "../common/Icons.jsx";

const Chat = lazy(() => import("./Home_Components/Chat.jsx"));
const Sidebar = lazy(() => import("./Home_Components/Sidebar.jsx"));

function Home() {
  const activeConversation = useSelector(
    (state) => state.chat.activeConversation
  );
  const isChatOpen = Boolean(activeConversation);

  const dispatch = useDispatch();
  const store = useStore();
  const unreadCount = useSelector((state) => state.notification.unreadCount);

  useEffect(() => {
    document.title = unreadCount > 0 ? `(${unreadCount}) Chat` : "Chat";
    return () => {
      document.title = "Chat";
    };
  }, [unreadCount]);

  useEffect(() => {
    const userId = sessionStorage.getItem("id");
    if (!userId) return;

    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (window.Notification?.permission === "default") {
      window.Notification.requestPermission();
    }

    axios
      .get(ENDPOINTS.MESSAGES.NOTIFICATIONS)
      .then((res) => {
        const data = res.data.data;
        if (data?.notifications) dispatch(loadUnread(data));
      })
      .catch((error) => console.error("Notifications error:", error));
  }, [dispatch]);

  useEffect(() => {
    const handleNotification = (data) => {
      const openId = store.getState().chat.activeConversation?._id;
      const isOpen = openId === data.conversationId;

      // Already reading this chat: mark it read instead of counting it.
      if (isOpen && !document.hidden) {
        axios
          .put(ENDPOINTS.MESSAGES.MARK_READ, { conversationId: data.conversationId })
          .catch((error) => console.error("Mark read error:", error));
        return;
      }

      dispatch(addNotification(data));

      if (window.Notification?.permission === "granted") {
        const popup = new window.Notification(data.sender?.Username || "New message", {
          body: previewText(data),
          tag: data.conversationId,
        });
        popup.onclick = () => {
          window.focus();
          popup.close();
        };
      }
    };

    socket.on("newNotification", handleNotification);
    return () => {
      socket.off("newNotification", handleNotification);
    };
  }, [dispatch, store]);

  return (
    <div className="Home">
      <Navbar />
      <main className="panel">
        <header className="panel-header">
          <span className="title-badge">
            <ChatIcon size={16} />
          </span>
          <h1>Chats</h1>
        </header>
        <div className={`container ${isChatOpen ? "chat-open" : ""}`}>
          <Suspense fallback={<SidebarSkeleton />}>
            <Sidebar />
          </Suspense>
          <Suspense fallback={<ChatSkeleton />}>
            <Chat />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export default React.memo(Home);
