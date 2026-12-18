import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { mediaUrl } from "../../Utilities/media.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import Avatar from "../common/Avatar.jsx";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import ContextMenu from "../common/ContextMenu.jsx";
import { CameraIcon, CheckIcon, CloseIcon, CopyIcon, ExitIcon, LinkIcon, MoreIcon, ShieldIcon, TrashIcon } from "../common/Icons.jsx";
import UserPicker from "./UserPicker.jsx";

function GroupDetails({ group, canEdit, run }) {
  const [name, setName] = useState(group.name);
  const [description, setDescription] = useState(group.description);

  const save = (fields) => {
    const form = new FormData();
    Object.entries(fields).forEach(([key, value]) => form.append(key, value));
    return run(() => api.patch(ENDPOINTS.GROUPS.ONE(group.conversationId), form), "Saved");
  };

  const changed = name !== group.name || description !== group.description;

  return (
    <>
      <div className="groupHero">
        <Avatar key={group.image} src={mediaUrl(group.image)} alt={group.name} size={88} />
        {!canEdit && (
          <>
            <h3>{group.name}</h3>
            <p className="mutedText">Group · {group.members.length} members</p>
            <p className="mutedText">{group.description || "No description"}</p>
          </>
        )}
        {canEdit && (
          <div className="formRow">
            <label className="smallBtn">
              <CameraIcon size={14} />
              Change picture
              <input type="file" accept="image/*" hidden onChange={(event) => event.target.files[0] && save({ file: event.target.files[0] })} />
            </label>
            {group.image && (
              <button type="button" className="smallBtn danger" onClick={() => save({ removeImage: "true" })}>Remove picture</button>
            )}
          </div>
        )}
      </div>
      {canEdit && (
        <>
          <label className="formLabel">
            Group name
            <input className="formInput" maxLength={60} value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="formLabel">
            Description
            <textarea className="formInput" rows={2} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} />
          </label>
          <button type="button" className="btn-primary" disabled={!changed || !name.trim()} onClick={() => save({ name, description })}>
            Save details
          </button>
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
  const [confirm, setConfirm] = useState(null);
  const [memberMenu, setMemberMenu] = useState(null);
  const close = () => dispatch(closeModal());

  if (!group) {
    return (
      <Modal title="Group info" onClose={close}>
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

  const ask = (title, text, label, request, closeAfter = false) =>
    setConfirm({ title, text, label, request, closeAfter });

  const runConfirmed = async () => {
    const { request, closeAfter } = confirm;
    setConfirm(null);
    if ((await run(request)) && closeAfter) close();
  };

  const answer = (userId, action) => run(() => api.post(ENDPOINTS.GROUPS.REQUEST(groupId, userId), { action }));
  const setPermission = (changes) => run(() => api.put(ENDPOINTS.GROUPS.PERMISSIONS(groupId), changes));

  const invite = async () => {
    if (await run(() => api.post(ENDPOINTS.GROUPS.INVITE(groupId), { userIds: selected }), "Invitations sent")) {
      setSelected([]);
    }
  };

  const openMemberMenu = (event, member, admin) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setMemberMenu({
      x: rect.right - 200,
      y: rect.bottom + 4,
      items: [
        {
          label: admin ? "Remove as admin" : "Make group admin",
          icon: <ShieldIcon size={17} />,
          onClick: () => run(() => api.put(ENDPOINTS.GROUPS.ADMIN(groupId, member.id), { admin: !admin })),
        },
        { separator: true },
        {
          label: `Remove ${member.username}`,
          icon: <CloseIcon size={17} />,
          danger: true,
          onClick: () =>
            ask(`Remove ${member.username}?`, `${member.username} will be removed from this group.`, "Remove", () =>
              api.delete(ENDPOINTS.GROUPS.MEMBER(groupId, member.id))
            ),
        },
      ],
    });
  };

  return (
    <>
      <Modal title="Group info" onClose={close}>
        <GroupDetails key={group.conversationId} group={group} canEdit={canEdit} run={run} />
        {message && <p className="statusLine" role="status">{message}</p>}

        {isAdmin && (
          <>
            <h3 className="sectionTitle">Group permissions</h3>
            <div className="sectionCard">
              <label className="listRow">
                <span className="grow">
                  Edit group info and invite
                  <small>Who can change the group and add people</small>
                </span>
                <select className="formInput permSelect" value={group.editPermission} onChange={(event) => setPermission({ editPermission: event.target.value })}>
                  <option value="admins">Only admins</option>
                  <option value="all">All members</option>
                </select>
              </label>
              <label className="listRow">
                <span className="grow">
                  Approve new members
                  <small>Admin approves people who join by link</small>
                </span>
                <input type="checkbox" className="srOnly" checked={group.approveJoin} onChange={(event) => setPermission({ approveJoin: event.target.checked })} />
                <span className="toggle" aria-hidden="true" />
              </label>
            </div>
          </>
        )}

        {link && (
          <>
            <h3 className="sectionTitle">Invite link</h3>
            <div className="linkBox">
              <LinkIcon size={16} />
              <span>{link}</span>
              <button type="button" className="smallBtn" onClick={() => run(() => navigator.clipboard.writeText(link), "Link copied")}>
                <CopyIcon size={14} />
                Copy
              </button>
            </div>
            {isAdmin && (
              <button
                type="button"
                className="smallBtn danger resetLink"
                onClick={() =>
                  ask("Reset invite link?", "The old link will stop working and a new one will be created.", "Reset link", () =>
                    api.post(ENDPOINTS.GROUPS.INVITE_LINK(groupId))
                  )
                }
              >
                Reset link
              </button>
            )}
          </>
        )}

        {isAdmin && group.joinRequests.length > 0 && (
          <>
            <h3 className="sectionTitle">Join requests ({group.joinRequests.length})</h3>
            <div className="sectionCard">
              {group.joinRequests.map((user) => (
                <div key={user.id} className="listRow">
                  <Avatar src={mediaUrl(user.profileImage)} alt={user.username} size={36} />
                  <span className="grow">{user.username}</span>
                  <button type="button" className="smallBtn accept" onClick={() => answer(user.id, "accept")}>
                    <CheckIcon size={13} />
                    Accept
                  </button>
                  <button type="button" className="smallBtn danger" onClick={() => answer(user.id, "reject")}>Reject</button>
                </div>
              ))}
            </div>
          </>
        )}

        <h3 className="sectionTitle">{group.members.length} members</h3>
        <div className="sectionCard">
          {group.members.map((member) => {
            const admin = group.admins.includes(member.id);
            const online = member.id === me || (users.find((user) => user.id === member.id)?.isOnline ?? member.isOnline);
            return (
              <div key={member.id} className="listRow">
                <span className="avatarWrap">
                  <Avatar src={mediaUrl(member.profileImage)} alt={member.username} size={38} />
                  {online && <span className="onlineDot" role="img" aria-label="online" />}
                </span>
                <span className="grow">
                  <span>
                    {member.id === me ? "You" : member.username}
                    {admin && <span className="roleBadge">Group admin</span>}
                  </span>
                  <small>{online ? "online" : "offline"}</small>
                </span>
                {isAdmin && member.id !== me && (
                  <button type="button" className="memberMenuBtn" aria-label={`Actions for ${member.username}`} onClick={(event) => openMemberMenu(event, member, admin)}>
                    <MoreIcon size={18} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {canEdit && (
          <>
            <h3 className="sectionTitle">Invite members</h3>
            <UserPicker selected={selected} onChange={setSelected} exclude={group.members.map((member) => member.id)} />
            <button type="button" className="btn-ghost" disabled={!selected.length} onClick={invite}>
              Send invitations{selected.length > 0 ? ` (${selected.length})` : ""}
            </button>
          </>
        )}

        <div className="dangerZone">
          <button type="button" className="dangerRow" onClick={() => ask("Leave this group?", "You will stop receiving messages from this group.", "Leave group", () => api.post(ENDPOINTS.GROUPS.LEAVE(groupId)), true)}>
            <ExitIcon size={18} />
            Leave group
          </button>
          {isAdmin && (
            <button type="button" className="dangerRow" onClick={() => ask("Delete this group?", "The group and its messages will be deleted for everyone. This cannot be undone.", "Delete group", () => api.delete(ENDPOINTS.GROUPS.ONE(groupId)), true)}>
              <TrashIcon size={18} />
              Delete group
            </button>
          )}
        </div>
      </Modal>

      {memberMenu && <ContextMenu x={memberMenu.x} y={memberMenu.y} items={memberMenu.items} onClose={() => setMemberMenu(null)} />}
      {confirm && (
        <ConfirmDialog title={confirm.title} message={confirm.text} confirmLabel={confirm.label} danger onConfirm={runConfirmed} onClose={() => setConfirm(null)} />
      )}
    </>
  );
}

export default GroupInfoModal;
