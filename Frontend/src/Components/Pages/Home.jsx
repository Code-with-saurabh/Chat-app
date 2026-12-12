import React, { Suspense, lazy } from "react";
import { useSelector } from "react-redux";
import "./Home.css";
import SidebarSkeleton from "../Skeleton/SidebarSkeleton.jsx";
import ChatSkeleton from "../Skeleton/ChatSkeleton.jsx";
import Navbar from "./Home_Components/Navbar.jsx";
import NotificationBell from "../Notifications/NotificationBell.jsx";
import { ChatIcon } from "../common/Icons.jsx";

const Chat = lazy(() => import("./Home_Components/Chat.jsx"));
const Sidebar = lazy(() => import("./Home_Components/Sidebar.jsx"));

function Home() {
  const isChatOpen = useSelector((state) => Boolean(state.chat.activeChat));

  return (
    <div className="Home">
      <Navbar />
      <main className="panel">
        <header className="panel-header">
          <span className="title-badge">
            <ChatIcon size={16} />
          </span>
          <h1>Chats</h1>
          <span className="spacer" />
          <NotificationBell />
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

export default Home;
