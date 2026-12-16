import React, { useState } from "react";
import { useSelector } from "react-redux";
import Avatar from "../common/Avatar.jsx";
import { mediaUrl } from "../../Utilities/media.js";

function UserPicker({ selected, onChange, exclude = [] }) {
  const users = useSelector((state) => state.users.list);
  const [query, setQuery] = useState("");
  const shown = users.filter(
    (user) => !exclude.includes(user.id) && user.username.toLowerCase().includes(query.trim().toLowerCase())
  );

  const toggle = (id) =>
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <div>
      <input className="formInput" placeholder="Search users" value={query} onChange={(event) => setQuery(event.target.value)} />
      <div className="scrollList">
        {shown.length === 0 && <p className="mutedText">No users to show</p>}
        {shown.map((user) => (
          <label key={user.id} className="listRow">
            <Avatar src={mediaUrl(user.profileImage)} alt={user.username} size={30} />
            <span className="grow">{user.username}</span>
            <input type="checkbox" checked={selected.includes(user.id)} onChange={() => toggle(user.id)} />
          </label>
        ))}
      </div>
    </div>
  );
}

export default UserPicker;
