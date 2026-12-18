import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { messagesLoaded, setNotice } from "../../store/chatSlice.js";
import { markRead } from "../../store/notificationSlice.js";
import { setBlocked, setChatSetting } from "../../store/settingsSlice.js";
import { openModal } from "../../store/uiSlice.js";
import { setUsers } from "../../store/usersSlice.js";
import { setGroups } from "../../store/groupsSlice.js";
import ContextMenu from "../common/ContextMenu.jsx";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import {
  ArchiveIcon,
  BellIcon,
  BellOffIcon,
  BlockIcon,
  BroomIcon,
  ClockIcon,
  ImageIcon,
  InfoIcon,
  StarIcon,
  UnarchiveIcon,
} from "../common/Icons.jsx";

// One menu for every "chat actions" entry point: header "..." button, chat list right-click and long-press.
// `anchor` is { x, y } in viewport pixels; `onClose` is called when the menu and any dialog are finished.
function ChatActionsMenu({ conversationId, isGroup, userId, anchor, onClose }) {
  const dispatch = useDispatch();
  const setting = useSelector((state) => state.settings.chats[conversationId]);
  const blocked = useSelector((state) => Boolean(userId) && state.settings.blocked.includes(userId));
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [menuOpen, setMenuOpen] = useState(true);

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

  const clear = async () => {
    await request(async () => {
      await api.post(ENDPOINTS.CHATS.CLEAR(conversationId));
      dispatch(messagesLoaded([]));
      dispatch(markRead(conversationId));
      const [users, groups] = await Promise.all([api.get(ENDPOINTS.USERS.ALL), api.get(ENDPOINTS.GROUPS.ROOT)]);
      dispatch(setUsers(users.data.data));
      dispatch(setGroups(groups.data.data));
    });
    onClose();
  };

  const toggleBlock = async () => {
    await request(async () => {
      const res = blocked ? await api.delete(ENDPOINTS.USERS.BLOCK(userId)) : await api.post(ENDPOINTS.USERS.BLOCK(userId));
      dispatch(setBlocked(res.data.data.blocked));
    });
    onClose();
  };

  const open = (name) => () => dispatch(openModal({ name, conversationId, ...(name === "groupInfo" ? { groupId: conversationId } : {}) }));
  const muted = Boolean(setting?.muted);
  const archived = Boolean(setting?.archived);

  const items = [
    { label: "Group info", icon: <InfoIcon size={17} />, onClick: open("groupInfo"), hidden: !isGroup },
    { label: "Starred messages", icon: <StarIcon size={17} />, onClick: open("starred") },
    { label: "Wallpaper", icon: <ImageIcon size={17} />, onClick: open("wallpaper") },
    { label: "Disappearing messages", icon: <ClockIcon size={17} />, onClick: open("disappearing") },
    { separator: true },
    {
      label: muted ? "Unmute notifications" : "Mute notifications",
      icon: muted ? <BellIcon size={17} /> : <BellOffIcon size={17} />,
      onClick: () => update({ muted: !muted }),
    },
    {
      label: archived ? "Unarchive chat" : "Archive chat",
      icon: archived ? <UnarchiveIcon size={17} /> : <ArchiveIcon size={17} />,
      onClick: () => update({ archived: !archived }),
    },
    { separator: true },
    {
      label: blocked ? "Unblock" : "Block",
      icon: <BlockIcon size={17} />,
      danger: !blocked,
      hidden: isGroup || !userId,
      onClick: () => (blocked ? toggleBlock() : (setMenuOpen(false), setConfirmBlock(true))),
    },
    {
      label: "Clear chat",
      icon: <BroomIcon size={17} />,
      danger: true,
      onClick: () => {
        setMenuOpen(false);
        setConfirmClear(true);
      },
    },
  ];

  return (
    <>
      {menuOpen && <ContextMenu x={anchor.x} y={anchor.y} items={items} onClose={() => (confirmClear || confirmBlock ? setMenuOpen(false) : onClose())} />}
      {confirmClear && (
        <ConfirmDialog
          title="Clear this chat?"
          message="All messages in this chat will be removed for you only. Other people keep their copy."
          confirmLabel="Clear chat"
          danger
          onConfirm={clear}
          onClose={onClose}
        />
      )}
      {confirmBlock && (
        <ConfirmDialog
          title="Block this contact?"
          message="You will not be able to send or receive messages from them until you unblock. They are not told that they were blocked."
          confirmLabel="Block"
          danger
          onConfirm={toggleBlock}
          onClose={onClose}
        />
      )}
    </>
  );
}

export default ChatActionsMenu;
