import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { socket } from "../../socket.js";
import { mediaUrl } from "../../Utilities/media.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import Avatar from "../common/Avatar.jsx";

function ForwardModal({ messageId }) {
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.list);
  const groups = useSelector((state) => state.groups.list);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const targets = [
    ...groups.map((group) => ({ id: group.conversationId, name: group.name, image: group.image, isGroup: true })),
    ...users.map((user) => ({ id: user.id, name: user.username, image: user.profileImage, isGroup: false })),
  ];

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

  return (
    <Modal title="Forward to" onClose={() => dispatch(closeModal())}>
      <div>
        {targets.map((target) => (
          <label key={target.id} className="listRow">
            <Avatar src={mediaUrl(target.image)} alt={target.name} size={30} />
            <span className="grow">
              {target.name}
              {target.isGroup && <small>Group</small>}
            </span>
            <input type="checkbox" checked={selected.includes(target.id)} onChange={() => toggle(target.id)} />
          </label>
        ))}
      </div>
      {error && <p className="formError">{error}</p>}
      <button type="button" className="btn-primary" onClick={send} disabled={!selected.length || sending}>
        {sending ? "Sending..." : `Forward (${selected.length})`}
      </button>
    </Modal>
  );
}

export default ForwardModal;
