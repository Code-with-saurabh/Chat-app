import React, { useState } from "react";
import { useSelector } from "react-redux";
import Avatar from "../common/Avatar.jsx";
import { CheckIcon, CloseIcon, SearchIcon, UserIcon } from "../common/Icons.jsx";
import { mediaUrl } from "../../Utilities/media.js";

function UserPicker({ selected, onChange, exclude = [] }) {
  const users = useSelector((state) => state.users.list);
  const loaded = useSelector((state) => state.users.loaded);
  const [query, setQuery] = useState("");
  const shown = users.filter(
    (user) => !exclude.includes(user.id) && user.username.toLowerCase().includes(query.trim().toLowerCase())
  );
  const picked = users.filter((user) => selected.includes(user.id));

  const toggle = (id) =>
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <div className="userPicker">
      {picked.length > 0 && (
        <div className="selectedChips">
          {picked.map((user) => (
            <span key={user.id} className="chip">
              {user.username}
              <button type="button" aria-label={`Remove ${user.username}`} onClick={() => toggle(user.id)}>
                <CloseIcon size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="searchField">
        <SearchIcon size={16} />
        <input className="formInput" placeholder="Search users" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="scrollList">
        {!loaded && <p className="mutedText pickerNote">Loading users...</p>}
        {loaded && shown.length === 0 && (
          <div className="emptyState">
            <UserIcon size={26} />
            <span>{query ? "No users match your search" : "No users to show"}</span>
          </div>
        )}
        {shown.map((user) => {
          const on = selected.includes(user.id);
          return (
            <label key={user.id} className="listRow">
              <Avatar src={mediaUrl(user.profileImage)} alt={user.username} size={36} />
              <span className="grow">{user.username}</span>
              <input type="checkbox" className="srOnly" checked={on} onChange={() => toggle(user.id)} />
              <span className={`checkMark ${on ? "on" : ""}`}><CheckIcon size={12} /></span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

export default UserPicker;
