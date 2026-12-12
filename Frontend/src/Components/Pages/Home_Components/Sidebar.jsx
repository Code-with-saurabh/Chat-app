import React, { useRef } from "react";
import { useSelector } from "react-redux";
import { useVirtualizer } from "@tanstack/react-virtual";
import "./Sidebar.css";
import Search from "./Search.jsx";
import Chats from "./Chats.jsx";

function Sidebar() {
  const parentRef = useRef(null);
  const { list, loaded } = useSelector((state) => state.users);

  const rowVirtualizer = useVirtualizer({
    count: list.length,
    getScrollElement: () => parentRef.current,
    getItemKey: (index) => list[index].id,
    estimateSize: () => 64,
    overscan: 5,
  });

  return (
    <div className="Sidebar">
      <Search />

      <div ref={parentRef} className="chatList">
        {loaded && list.length === 0 && <p className="chatListEmpty">No users yet</p>}
        <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative", width: "100%" }}>
          {rowVirtualizer.getVirtualItems().map((row) => (
            <div
              key={row.key}
              ref={rowVirtualizer.measureElement}
              data-index={row.index}
              style={{ position: "absolute", top: 0, left: 0, width: "100%", transform: `translateY(${row.start}px)` }}
            >
              <Chats user={list[row.index]} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default React.memo(Sidebar);
