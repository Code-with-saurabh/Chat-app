import React, { useEffect, useState } from "react";
import "./Search.css";
import api, { errorMessage } from "../../../Utilities/axios.js";
import { ENDPOINTS } from "../../../constants/api.js";
import { useOpenChat } from "../../../hooks/useOpenChat.js";
import { mediaUrl } from "../../../Utilities/media.js";
import Avatar from "../../common/Avatar.jsx";
import { SearchIcon } from "../../common/Icons.jsx";

function Search() {
  const openChat = useOpenChat();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [focused, setFocused] = useState(-1);

  useEffect(() => {
    const username = query.trim();
    if (!username) return undefined;

    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await api.get(ENDPOINTS.USERS.SEARCH, { params: { username } });
        if (!active) return;
        setUsers(res.data.data);
        setMessage(res.data.data.length ? "" : "No users found");
        setFocused(-1);
      } catch (error) {
        if (active) setMessage(errorMessage(error, "Failed to search"));
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const reset = () => {
    setQuery("");
    setUsers([]);
    setMessage("");
    setFocused(-1);
  };

  const choose = (user) => {
    reset();
    openChat(user.id);
  };

  const handleChange = (event) => {
    if (event.target.value.trim()) setQuery(event.target.value);
    else reset();
  };

  const handleKey = (event) => {
    if (event.key === "Escape") return reset();
    if (!users.length) return undefined;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setFocused((index) => (index + 1) % users.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setFocused((index) => (index <= 0 ? users.length - 1 : index - 1));
    } else if (event.key === "Enter" && users[focused]) {
      choose(users[focused]);
    }
    return undefined;
  };

  return (
    <div className="Search">
      <div className="Serachfor">
        <SearchIcon size={15} />
        <input type="text" placeholder="Find user" aria-label="Find user" value={query} onKeyDown={handleKey} onChange={handleChange} />
      </div>
      {message && <span className="EPS">{message}</span>}
      {users.map((user, index) => (
        <button
          type="button"
          className={`userChat ${index === focused ? "searchFocused" : ""}`}
          key={user.id}
          onMouseEnter={() => setFocused(index)}
          onClick={() => choose(user)}
        >
          <Avatar src={mediaUrl(user.profileImage)} alt={user.username} size={40} />
          <span>{user.username}</span>
        </button>
      ))}
    </div>
  );
}

export default React.memo(Search);
