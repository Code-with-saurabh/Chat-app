import React from "react";
import "./Navbar.css";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { removeUser } from "../../../store/userSlice.js";
import { closeChat } from "../../../store/chatSlice.js";
import { clearUsers } from "../../../store/usersSlice.js";
import { clearNotifications } from "../../../store/notificationSlice.js";
import api from "../../../Utilities/axios.js";
import { ENDPOINTS } from "../../../constants/api.js";
import { clearSession, getRefreshToken } from "../../../Utilities/session.js";
import { mediaUrl } from "../../../Utilities/media.js";
import Avatar from "../../common/Avatar.jsx";
import Logo from "../../common/Logo.jsx";
import ThemeSwitcher from "../../common/ThemeSwitcher.jsx";
import { ChatIcon, LogoutIcon } from "../../common/Icons.jsx";

function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { username, profileImage } = useSelector((state) => state.user);

  const handleLogout = async () => {
    try {
      await api.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken: getRefreshToken() });
    } catch (error) {
      console.error("Logout API failed:", error);
    }

    clearSession();
    dispatch(removeUser());
    dispatch(closeChat());
    dispatch(clearUsers());
    dispatch(clearNotifications());
    navigate("/login");
  };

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

      <button type="button" className="rail-link" onClick={handleLogout} title="Logout" aria-label="Logout">
        <LogoutIcon />
      </button>

      <Link to="/update-profile" className="rail-avatar" title={username} aria-label="Update profile">
        <Avatar key={profileImage} src={mediaUrl(profileImage)} alt={username} size={34} />
      </Link>
    </nav>
  );
}

export default React.memo(Navbar);
