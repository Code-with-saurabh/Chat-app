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
  const [tab, setTab] = useState("received");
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
  const list = tab === "received" ? received : sent;

  return (
    <Modal title="Group invitations" onClose={() => dispatch(closeModal())}>
      <div className="segmented" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "received"} className={tab === "received" ? "on" : ""} onClick={() => setTab("received")}>
          Received{received.length > 0 && <span className="segCount">{received.length}</span>}
        </button>
        <button type="button" role="tab" aria-selected={tab === "sent"} className={tab === "sent" ? "on" : ""} onClick={() => setTab("sent")}>
          Sent{sent.length > 0 && <span className="segCount">{sent.length}</span>}
        </button>
      </div>
      {error && <p className="formError">{error}</p>}

      {list.length === 0 && (
        <div className="emptyState">
          <span>{tab === "received" ? "No pending invitations" : "You have not sent any invitations"}</span>
        </div>
      )}

      {tab === "received" &&
        received.map((item) => (
          <div key={item._id} className="listRow">
            <Avatar src={mediaUrl(item.conversation?.groupImage)} alt={item.conversation?.groupName} size={40} />
            <span className="grow">
              {item.conversation?.groupName || "Deleted group"}
              <small>Invited by {item.from?.Username}</small>
            </span>
            <button type="button" className="smallBtn accept" onClick={() => respond(item._id, "accept")}>Accept</button>
            <button type="button" className="smallBtn danger" onClick={() => respond(item._id, "reject")}>Reject</button>
          </div>
        ))}

      {tab === "sent" &&
        sent.map((item) => (
          <div key={item._id} className="listRow">
            <Avatar src={mediaUrl(item.to?.ProfileImage)} alt={item.to?.Username} size={40} />
            <span className="grow">
              {item.to?.Username}
              <small>{item.conversation?.groupName}</small>
            </span>
            <span className={`statusPill ${item.status}`}>{item.status}</span>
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
