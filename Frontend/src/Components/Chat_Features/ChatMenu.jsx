import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { messagesLoaded, setNotice } from "../../store/chatSlice.js";
import { markRead } from "../../store/notificationSlice.js";
import { setChatSetting } from "../../store/settingsSlice.js";
import { openModal } from "../../store/uiSlice.js";
import { setUsers } from "../../store/usersSlice.js";
import { setGroups } from "../../store/groupsSlice.js";
import { MoreIcon } from "../common/Icons.jsx";

function ChatMenu({ conversationId, isGroup }) {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const setting = useSelector((state) => state.settings.chats[conversationId]);

  const request = async (action) => {
    try {
      await action();
    } catch (error) {
      dispatch(setNotice(errorMessage(error)));
    }
  };

  const update = (changes) =>
    request(async () => {
      const res = await api.put(ENDPOINTS.CHATS.SETTING(conversationId), changes);
      dispatch(setChatSetting({ conversationId, setting: res.data.data }));
    });

  const clear = () => {
    if (!window.confirm("Clear all messages in this chat for you?")) return;
    request(async () => {
      await api.post(ENDPOINTS.CHATS.CLEAR(conversationId));
      dispatch(messagesLoaded([]));
      dispatch(markRead(conversationId));
      const [users, groups] = await Promise.all([api.get(ENDPOINTS.USERS.ALL), api.get(ENDPOINTS.GROUPS.ROOT)]);
      dispatch(setUsers(users.data.data));
      dispatch(setGroups(groups.data.data));
    });
  };

  const items = [
    isGroup && ["Group info", () => dispatch(openModal({ name: "groupInfo", groupId: conversationId }))],
    ["Starred messages", () => dispatch(openModal({ name: "starred", conversationId }))],
    ["Wallpaper", () => dispatch(openModal({ name: "wallpaper", conversationId }))],
    ["Disappearing messages", () => dispatch(openModal({ name: "disappearing", conversationId }))],
    [setting?.muted ? "Unmute chat" : "Mute chat", () => update({ muted: !setting?.muted })],
    [setting?.archived ? "Unarchive chat" : "Archive chat", () => update({ archived: !setting?.archived })],
    ["Clear chat", clear],
  ].filter(Boolean);

  return (
    <div className="chatMenu">
      <button type="button" className="icon-btn" aria-label="Chat options" onClick={() => setOpen(!open)}>
        <MoreIcon />
      </button>
      {open && (
        <>
          <div className="popBackdrop" onClick={() => setOpen(false)} />
          <div className="popMenu chatMenuList">
            {items.map(([label, action]) => (
              <button
                type="button"
                key={label}
                onClick={() => {
                  setOpen(false);
                  action();
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default ChatMenu;
