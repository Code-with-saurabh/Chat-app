import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { previewText } from "../../Utilities/media.js";
import { dayLabel, formatTime } from "../../Utilities/format.js";
import { useOpenChat, useOpenGroup } from "../../hooks/useOpenChat.js";
import { highlightMessage } from "../../store/chatSlice.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";

function StarredModal({ conversationId }) {
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  const openGroup = useOpenGroup();
  const me = useSelector((state) => state.user.id);
  const users = useSelector((state) => state.users.list);
  const groups = useSelector((state) => state.groups.list);
  const openId = useSelector((state) => state.chat.activeChat?.conversationId);
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get(ENDPOINTS.CHATS.STARRED, { params: { conversationId } })
      .then((res) => active && setItems(res.data.data))
      .catch((requestError) => active && setError(errorMessage(requestError)));
    return () => {
      active = false;
    };
  }, [conversationId]);

  const chatOf = (message) => {
    const group = groups.find((item) => item.conversationId === message.conversationId);
    if (group) return { name: group.name, open: () => openGroup(group.conversationId, message._id) };
    const user = users.find((item) => item.conversationId === message.conversationId);
    return { name: user?.username || "Chat", open: user ? () => openChat(user.id, message._id) : null };
  };

  const jump = (message) => {
    dispatch(closeModal());
    if (message.conversationId === openId) dispatch(highlightMessage(message._id));
    else chatOf(message).open?.();
  };

  const senderOf = (message) =>
    message.sender === me ? "You" : users.find((user) => user.id === message.sender)?.username || "Member";

  return (
    <Modal title="Starred messages" onClose={() => dispatch(closeModal())}>
      {error && <p className="formError">{error}</p>}
      {items?.length === 0 && <p className="mutedText">No starred messages</p>}
      {items?.map((message) => (
        <button type="button" key={message._id} className="listRow" onClick={() => jump(message)}>
          <span className="grow">
            {previewText(message) || message.fileName}
            <small>
              {senderOf(message)} · {chatOf(message).name} · {dayLabel(message.createdAt)}, {formatTime(message.createdAt)}
            </small>
          </span>
        </button>
      ))}
    </Modal>
  );
}

export default StarredModal;
