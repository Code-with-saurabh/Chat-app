import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { mediaUrl } from "../../Utilities/media.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import Avatar from "../common/Avatar.jsx";
import UserPicker from "./UserPicker.jsx";

function GroupDetails({ group, canEdit, run }) {
  const [name, setName] = useState(group.name);
  const [description, setDescription] = useState(group.description);

  const save = (fields) => {
    const form = new FormData();
    Object.entries(fields).forEach(([key, value]) => form.append(key, value));
    return run(() => api.patch(ENDPOINTS.GROUPS.ONE(group.conversationId), form), "Saved");
  };

  return (
    <>
      <div className="formRow">
        <Avatar key={group.image} src={mediaUrl(group.image)} alt={group.name} size={64} />
        {canEdit && (
          <>
            <label className="smallBtn">
              Change picture
              <input type="file" accept="image/*" hidden onChange={(event) => event.target.files[0] && save({ file: event.target.files[0] })} />
            </label>
            {group.image && (
              <button type="button" className="smallBtn" onClick={() => save({ removeImage: "true" })}>Remove picture</button>
            )}
          </>
        )}
      </div>
      {canEdit ? (
        <>
          <label className="formLabel">
            Group name
            <input className="formInput" maxLength={60} value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="formLabel">
            Description
            <textarea className="formInput" rows={2} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} />
          </label>
          <button type="button" className="btn-ghost" onClick={() => save({ name, description })}>Save details</button>
        </>
      ) : (
        <>
          <strong>{group.name}</strong>
          <p className="mutedText">{group.description || "No description"}</p>
        </>
      )}
    </>
  );
}

function GroupInfoModal({ groupId }) {
  const dispatch = useDispatch();
  const me = useSelector((state) => state.user.id);
  const group = useSelector((state) => state.groups.list.find((item) => item.conversationId === groupId));
  const users = useSelector((state) => state.users.list);
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("");
  const close = () => dispatch(closeModal());

  if (!group) {
    return (
      <Modal title="Group" onClose={close}>
        <p className="mutedText">This group is not available.</p>
      </Modal>
    );
  }

  const isAdmin = group.admins.includes(me);
  const canEdit = isAdmin || group.editPermission === "all";
  const link = group.inviteCode ? `${window.location.origin}/join/${group.inviteCode}` : "";

  const run = async (request, success = "") => {
    setMessage("");
    try {
      await request();
      setMessage(success);
      return true;
    } catch (error) {
      setMessage(errorMessage(error));
      return false;
    }
  };

  const confirmRun = (question, request) => async () => {
    if (window.confirm(question) && (await run(request))) close();
  };

  const answer = (userId, action) => run(() => api.post(ENDPOINTS.GROUPS.REQUEST(groupId, userId), { action }));
  const setPermission = (changes) => run(() => api.put(ENDPOINTS.GROUPS.PERMISSIONS(groupId), changes));

  const invite = async () => {
    if (await run(() => api.post(ENDPOINTS.GROUPS.INVITE(groupId), { userIds: selected }), "Invitations sent")) {
      setSelected([]);
    }
  };

  return (
    <Modal title="Group info" onClose={close}>
      <GroupDetails key={group.conversationId} group={group} canEdit={canEdit} run={run} />
      {message && <p className="mutedText" role="status">{message}</p>}

      {isAdmin && (
        <>
          <h3 className="sectionTitle">Permissions</h3>
          <label className="formLabel">
            Who can edit group info and invite
            <select className="formInput" value={group.editPermission} onChange={(event) => setPermission({ editPermission: event.target.value })}>
              <option value="admins">Only admins</option>
              <option value="all">All members</option>
            </select>
          </label>
          <label className="formRow mutedText">
            <input type="checkbox" checked={group.approveJoin} onChange={(event) => setPermission({ approveJoin: event.target.checked })} />
            Admin must approve people who join by link
          </label>
        </>
      )}

      {link && (
        <>
          <h3 className="sectionTitle">Invite link</h3>
          <input className="formInput" value={link} readOnly onFocus={(event) => event.target.select()} />
          <div className="formRow">
            <button type="button" className="smallBtn" onClick={() => run(() => navigator.clipboard.writeText(link), "Link copied")}>Copy link</button>
            {isAdmin && (
              <button type="button" className="smallBtn" onClick={() => run(() => api.post(ENDPOINTS.GROUPS.INVITE_LINK(groupId)), "New link created")}>
                Reset link
              </button>
            )}
          </div>
        </>
      )}

      {isAdmin && group.joinRequests.length > 0 && (
        <>
          <h3 className="sectionTitle">Join requests ({group.joinRequests.length})</h3>
          {group.joinRequests.map((user) => (
            <div key={user.id} className="listRow">
              <Avatar src={mediaUrl(user.profileImage)} alt={user.username} size={30} />
              <span className="grow">{user.username}</span>
              <button type="button" className="smallBtn" onClick={() => answer(user.id, "accept")}>Accept</button>
              <button type="button" className="smallBtn danger" onClick={() => answer(user.id, "reject")}>Reject</button>
            </div>
          ))}
        </>
      )}

      <h3 className="sectionTitle">Members ({group.members.length})</h3>
      <div>
        {group.members.map((member) => {
          const admin = group.admins.includes(member.id);
          const online = member.id === me || (users.find((user) => user.id === member.id)?.isOnline ?? member.isOnline);
          return (
            <div key={member.id} className="listRow">
              <Avatar src={mediaUrl(member.profileImage)} alt={member.username} size={30} />
              <span className="grow">
                {member.id === me ? "You" : member.username}
                <small>{admin ? "Admin · " : ""}{online ? "online" : "offline"}</small>
              </span>
              {isAdmin && member.id !== me && (
                <>
                  <button type="button" className="smallBtn" onClick={() => run(() => api.put(ENDPOINTS.GROUPS.ADMIN(groupId, member.id), { admin: !admin }))}>
                    {admin ? "Remove admin" : "Make admin"}
                  </button>
                  <button
                    type="button"
                    className="smallBtn danger"
                    onClick={() => window.confirm(`Remove ${member.username}?`) && run(() => api.delete(ENDPOINTS.GROUPS.MEMBER(groupId, member.id)))}
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>

      {canEdit && (
        <>
          <h3 className="sectionTitle">Invite members</h3>
          <UserPicker selected={selected} onChange={setSelected} exclude={group.members.map((member) => member.id)} />
          <button type="button" className="btn-ghost" disabled={!selected.length} onClick={invite}>Send invitations</button>
        </>
      )}

      <div className="formRow">
        <button type="button" className="smallBtn danger" onClick={confirmRun("Leave this group?", () => api.post(ENDPOINTS.GROUPS.LEAVE(groupId)))}>
          Leave group
        </button>
        {isAdmin && (
          <button type="button" className="smallBtn danger" onClick={confirmRun("Delete this group for everyone?", () => api.delete(ENDPOINTS.GROUPS.ONE(groupId)))}>
            Delete group
          </button>
        )}
      </div>
    </Modal>
  );
}

export default GroupInfoModal;
