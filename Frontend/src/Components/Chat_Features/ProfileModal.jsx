import React from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { lastSeenLabel } from "../../Utilities/format.js";
import { mediaUrl } from "../../Utilities/media.js";
import { useOpenChat } from "../../hooks/useOpenChat.js";
import { setNotice } from "../../store/chatSlice.js";
import { setBlocked } from "../../store/settingsSlice.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import Avatar from "../common/Avatar.jsx";
import { BlockIcon, ChatIcon } from "../common/Icons.jsx";

function ProfileModal({ userId }) {
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  const user = useSelector((state) => state.users.list.find((item) => item.id === userId));
  const blocked = useSelector((state) => state.settings.blocked.includes(userId));
  const close = () => dispatch(closeModal());

  if (!user) {
    return (
      <Modal title="Contact info" size="sm" onClose={close}>
        <p className="mutedText">This user is not available.</p>
      </Modal>
    );
  }

  const toggleBlock = async () => {
    try {
      const res = blocked ? await api.delete(ENDPOINTS.USERS.BLOCK(userId)) : await api.post(ENDPOINTS.USERS.BLOCK(userId));
      dispatch(setBlocked(res.data.data.blocked));
    } catch (error) {
      dispatch(setNotice(errorMessage(error)));
    }
  };

  const message = () => {
    close();
    openChat(userId);
  };

  return (
    <Modal title="Contact info" size="sm" onClose={close}>
      <div className="groupHero">
        <Avatar key={user.profileImage} src={mediaUrl(user.profileImage)} alt={user.username} size={112} />
        <h3>{user.username}</h3>
        <p className={`mutedText ${user.isOnline ? "onlineText" : ""}`}>
          {user.isOnline ? "online" : lastSeenLabel(user.lastSeen)}
        </p>
      </div>

      <h3 className="sectionTitle">Status</h3>
      <p className="profileStatus">{user.status || "Available"}</p>

      <button type="button" className="btn-primary" onClick={message}>
        <ChatIcon size={16} />
        Send message
      </button>
      <button type="button" className={`btn-ghost ${blocked ? "" : "dangerText"}`} onClick={toggleBlock}>
        <BlockIcon size={16} />
        {blocked ? `Unblock ${user.username}` : `Block ${user.username}`}
      </button>
    </Modal>
  );
}

export default ProfileModal;
