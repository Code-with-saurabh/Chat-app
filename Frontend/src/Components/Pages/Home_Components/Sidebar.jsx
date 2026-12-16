import React, { useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useVirtualizer } from "@tanstack/react-virtual";
import "./Sidebar.css";
import Search from "./Search.jsx";
import Chats from "./Chats.jsx";

const time = (item) => new Date(item.lastMessage?.createdAt || item.createdAt || 0).getTime();

const toItems = (users, groups) =>
  [
    ...groups.map((group) => ({
      key: group.conversationId,
      isGroup: true,
      conversationId: group.conversationId,
      title: group.name,
      image: group.image,
      lastMessage: group.lastMessage,
      createdAt: group.createdAt,
    })),
    ...users.map((user) => ({
      key: user.id,
      id: user.id,
      conversationId: user.conversationId,
      title: user.username,
      image: user.profileImage,
      lastMessage: user.lastMessage,
      isOnline: user.isOnline,
    })),
  ].sort((a, b) => time(b) - time(a) || a.title.localeCompare(b.title));

function Sidebar() {
  const parentRef = useRef(null);
  const { list: users, loaded } = useSelector((state) => state.users);
  const groups = useSelector((state) => state.groups.list);
  const settings = useSelector((state) => state.settings.chats);
  const [showArchived, setShowArchived] = useState(false);

  const items = useMemo(() => toItems(users, groups), [users, groups]);
  const archived = items.filter((item) => settings[item.conversationId]?.archived);
  const list = showArchived ? archived : items.filter((item) => !settings[item.conversationId]?.archived);

  const rowVirtualizer = useVirtualizer({
    count: list.length,
    getScrollElement: () => parentRef.current,
    getItemKey: (index) => list[index].key,
    estimateSize: () => 64,
    overscan: 5,
  });

  return (
    <div className="Sidebar">
      <Search />

      {(archived.length > 0 || showArchived) && (
        <button type="button" className="archivedToggle" onClick={() => setShowArchived(!showArchived)}>
          {showArchived ? "← Back to chats" : `Archived (${archived.length})`}
        </button>
      )}

      <div ref={parentRef} className="chatList">
        {loaded && list.length === 0 && <p className="chatListEmpty">{showArchived ? "No archived chats" : "No chats yet"}</p>}
        <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative", width: "100%" }}>
          {rowVirtualizer.getVirtualItems().map((row) => (
            <div
              key={row.key}
              ref={rowVirtualizer.measureElement}
              data-index={row.index}
              style={{ position: "absolute", top: 0, left: 0, width: "100%", transform: `translateY(${row.start}px)` }}
            >
              <Chats item={list[row.index]} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default React.memo(Sidebar);
