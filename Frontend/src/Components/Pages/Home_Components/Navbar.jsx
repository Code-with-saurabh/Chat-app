import React from "react";
import "./Navbar.css";
import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { useLogout } from "../../../hooks/useLogout.js";
import { mediaUrl } from "../../../Utilities/media.js";
import Avatar from "../../common/Avatar.jsx";
import Logo from "../../common/Logo.jsx";
import ThemeSwitcher from "../../common/ThemeSwitcher.jsx";
import { ChatIcon, LogoutIcon } from "../../common/Icons.jsx";

function Navbar() {
  const logout = useLogout();
  const { username, profileImage } = useSelector((state) => state.user);

  return (
    <nav className="Navbar" aria-label="Main">
      <Link to="/" className="rail-logo" title="Chat" aria-label="Home">
        <Logo />
      </Link>

      <NavLink to="/" end className="rail-link" title="Chats" aria-label="Chats">
        <ChatIcon />
      </NavLink>

      <span className="rail-spacer" />

      <ThemeSwitcher />

      <button type="button" className="rail-link" onClick={() => logout()} title="Logout" aria-label="Logout">
        <LogoutIcon />
      </button>

      <Link to="/update-profile" className="rail-avatar" title={username} aria-label="Update profile">
        <Avatar key={profileImage} src={mediaUrl(profileImage)} alt={username} size={34} />
      </Link>
    </nav>
  );
}

export default React.memo(Navbar);
