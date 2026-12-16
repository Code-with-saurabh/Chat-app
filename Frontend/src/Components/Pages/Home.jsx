import React, { Suspense, lazy } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openModal } from "../../store/uiSlice.js";
import "./Home.css";
import SidebarSkeleton from "../Skeleton/SidebarSkeleton.jsx";
import ChatSkeleton from "../Skeleton/ChatSkeleton.jsx";
import Navbar from "./Home_Components/Navbar.jsx";
import NotificationBell from "../Notifications/NotificationBell.jsx";
import { ChatIcon, MailIcon, PlusIcon } from "../common/Icons.jsx";
import "../common/Modal.css";

const Chat = lazy(() => import("./Home_Components/Chat.jsx"));
const Sidebar = lazy(() => import("./Home_Components/Sidebar.jsx"));

function Home() {
  const dispatch = useDispatch();
  const pending = useSelector((state) => state.groups.invitations.received.length);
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
          <button type="button" className="icon-btn" onClick={() => dispatch(openModal({ name: "starred" }))} aria-label="Starred messages" title="Starred messages">
            ★
          </button>
          <button type="button" className="icon-btn" onClick={() => dispatch(openModal({ name: "createGroup" }))} aria-label="New group" title="New group">
            <PlusIcon />
          </button>
          <span className="notifications">
            <button type="button" className="icon-btn" onClick={() => dispatch(openModal({ name: "invitations" }))} aria-label="Invitations" title="Invitations">
              {pending > 0 && <span className="badge">{pending}</span>}
              <MailIcon />
            </button>
          </span>
          <button type="button" className="smallBtn" onClick={() => dispatch(openModal({ name: "settings" }))}>
            Settings
          </button>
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
