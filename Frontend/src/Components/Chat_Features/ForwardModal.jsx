import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { socket } from "../../socket.js";
import { mediaUrl } from "../../Utilities/media.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import Avatar from "../common/Avatar.jsx";
import { CheckIcon, SearchIcon, SendIcon } from "../common/Icons.jsx";

function ForwardModal({ messageId }) {
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.list);
  const groups = useSelector((state) => state.groups.list);
  const [selected, setSelected] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const targets = [
    ...groups.map((group) => ({ id: group.conversationId, name: group.name, image: group.image, isGroup: true })),
    ...users.map((user) => ({ id: user.id, name: user.username, image: user.profileImage, isGroup: false })),
  ];
  const shown = targets.filter((target) => target.name.toLowerCase().includes(query.trim().toLowerCase()));

  const toggle = (id) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const send = () => {
    setSending(true);
    setError("");
    const picked = targets.filter((target) => selected.includes(target.id));
    const payload = {
      messageId,
      conversationIds: picked.filter((target) => target.isGroup).map((target) => target.id),
      userIds: picked.filter((target) => !target.isGroup).map((target) => target.id),
    };

    socket.timeout(10000).emit("forwardMessage", payload, (timeout, response) => {
      if (timeout || response?.error) {
        setError(response?.error || "Could not reach the server.");
        setSending(false);
        return;
      }
      dispatch(closeModal());
    });
  };

  const names = targets.filter((target) => selected.includes(target.id)).map((target) => target.name).join(", ");

  return (
    <Modal
      title="Forward message to"
      onClose={() => dispatch(closeModal())}
      footer={
        <>
          <span className="footerNote">{names || "Select one or more chats"}</span>
          <button type="button" className="btn-primary" onClick={send} disabled={!selected.length || sending}>
            <SendIcon size={16} />
            {sending ? "Sending..." : "Forward"}
          </button>
        </>
      }
    >
      <div className="searchField">
        <SearchIcon size={16} />
        <input className="formInput" placeholder="Search chats" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="scrollList tall">
        {shown.length === 0 && <p className="emptyState">No chats found</p>}
        {shown.map((target) => (
          <label key={target.id} className="listRow">
            <Avatar src={mediaUrl(target.image)} alt={target.name} size={36} />
            <span className="grow">
              {target.name}
              {target.isGroup && <small>Group</small>}
            </span>
            <input type="checkbox" className="srOnly" checked={selected.includes(target.id)} onChange={() => toggle(target.id)} />
            <span className={`checkMark ${selected.includes(target.id) ? "on" : ""}`}><CheckIcon size={12} /></span>
          </label>
        ))}
      </div>
      {error && <p className="formError">{error}</p>}
    </Modal>
  );
}

export default ForwardModal;
