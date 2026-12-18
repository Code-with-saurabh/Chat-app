import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { mediaUrl } from "../../Utilities/media.js";
import { useOpenGroup } from "../../hooks/useOpenChat.js";
import { setGroups } from "../../store/groupsSlice.js";
import Avatar from "../common/Avatar.jsx";
import "../common/Modal.css";

function JoinGroup() {
  const { code } = useParams();
  const dispatch = useDispatch();
  const openGroup = useOpenGroup();
  const [group, setGroup] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get(ENDPOINTS.GROUPS.JOIN(code))
      .then((res) => active && setGroup(res.data.data))
      .catch((error) => active && setMessage(errorMessage(error)));
    return () => {
      active = false;
    };
  }, [code]);

  const join = async () => {
    try {
      const res = await api.post(ENDPOINTS.GROUPS.JOIN(code));
      const { joined, conversationId } = res.data.data;
      if (!joined) {
        setGroup((current) => ({ ...current, requested: true }));
        return;
      }
      const groups = await api.get(ENDPOINTS.GROUPS.ROOT);
      dispatch(setGroups(groups.data.data));
      openGroup(conversationId);
    } catch (error) {
      setMessage(errorMessage(error));
    }
  };

  return (
    <div className="joinPage">
      <div className="modalBox modal-sm">
        <div className="modalBody joinBody">
          {!group && !message && <p className="mutedText">Loading...</p>}
          {group && (
            <>
              <Avatar src={mediaUrl(group.image)} alt={group.name} size={88} />
              <h2 className="joinTitle">{group.name}</h2>
              <p className="mutedText">Group · {group.memberCount} members</p>
              {group.description && <p className="joinDescription">{group.description}</p>}
              {group.requested && !group.isMember ? (
                <p className="requestSent">Request sent. An admin has to approve it.</p>
              ) : (
                <button type="button" className="btn-primary joinBtn" onClick={join}>
                  {group.isMember ? "Open group" : group.approveJoin ? "Request to join" : "Join group"}
                </button>
              )}
            </>
          )}
          {message && <p className="formError">{message}</p>}
          <Link to="/" className="btn-ghost joinBtn">Back to chats</Link>
        </div>
      </div>
    </div>
  );
}

export default JoinGroup;
