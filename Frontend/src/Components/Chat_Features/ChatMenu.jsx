import React, { useState } from "react";
import { MoreIcon } from "../common/Icons.jsx";
import ChatActionsMenu from "./ChatActionsMenu.jsx";

function ChatMenu({ conversationId, isGroup, userId }) {
  const [anchor, setAnchor] = useState(null);

  const toggle = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setAnchor({ x: rect.right - 220, y: rect.bottom + 6 });
  };

  return (
    <div className="chatMenu">
      <button type="button" className="icon-btn" aria-label="Chat options" onClick={toggle}>
        <MoreIcon />
      </button>
      {anchor && (
        <ChatActionsMenu conversationId={conversationId} isGroup={isGroup} userId={userId} anchor={anchor} onClose={() => setAnchor(null)} />
      )}
    </div>
  );
}

export default ChatMenu;
