import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { mediaUrl } from "../../Utilities/media.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import Avatar from "../common/Avatar.jsx";

function InvitationsModal() {
  const dispatch = useDispatch();
  const { received, sent } = useSelector((state) => state.groups.invitations);
  const [error, setError] = useState("");

  const run = async (request) => {
    setError("");
    try {
      await request();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const respond = (id, action) => run(() => api.post(ENDPOINTS.GROUPS.INVITATION(id), { action }));

  return (
    <Modal title="Invitations" onClose={() => dispatch(closeModal())}>
      {error && <p className="formError">{error}</p>}

      <h3 className="sectionTitle">Received</h3>
      {received.length === 0 && <p className="mutedText">No pending invitations</p>}
      {received.map((item) => (
        <div key={item._id} className="listRow">
          <Avatar src={mediaUrl(item.conversation?.groupImage)} alt={item.conversation?.groupName} size={34} />
          <span className="grow">
            {item.conversation?.groupName || "Deleted group"}
            <small>from {item.from?.Username}</small>
          </span>
          <button type="button" className="smallBtn" onClick={() => respond(item._id, "accept")}>Accept</button>
          <button type="button" className="smallBtn danger" onClick={() => respond(item._id, "reject")}>Reject</button>
        </div>
      ))}

      <h3 className="sectionTitle">Sent</h3>
      {sent.length === 0 && <p className="mutedText">You have not sent any invitations</p>}
      {sent.map((item) => (
        <div key={item._id} className="listRow">
          <Avatar src={mediaUrl(item.to?.ProfileImage)} alt={item.to?.Username} size={34} />
          <span className="grow">
            {item.to?.Username}
            <small>{item.conversation?.groupName} · {item.status}</small>
          </span>
          {item.status === "pending" && (
            <button type="button" className="smallBtn danger" onClick={() => run(() => api.delete(ENDPOINTS.GROUPS.INVITATION(item._id)))}>
              Cancel
            </button>
          )}
        </div>
      ))}
    </Modal>
  );
}

export default InvitationsModal;
