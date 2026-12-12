import React, { useEffect } from "react";
import "./Navbar.css";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { clearSecondUser } from "../../../store/secondUserSlice";
import { removeUser } from "../../../store/userSlice";
import { clearChat } from "../../../store/chatSlice";
import { clearNotifications } from "../../../store/notificationSlice";
import axios from '../../../Utilities/axios.js';
import { ENDPOINTS } from '../../../constants/api.js';
import { socket } from '../../../socket.js';
import Avatar from "../../common/Avatar.jsx";
import { BrandIcon, ChatIcon, LogoutIcon } from "../../common/Icons.jsx";

function Navbar() {
	const navigate = useNavigate();
	const dispatch = useDispatch();

	const profileImage = sessionStorage.getItem("profileImage");
	const usernameSession = sessionStorage.getItem("Username");
	const usernameRedux = useSelector((state) => state.user.username);

	useEffect(() => {
		if (!usernameSession) {
			navigate("/login");
		}
	}, [usernameSession, navigate]);

	const handleLogout = async () => {
		try {
			const refreshToken = sessionStorage.getItem("refreshToken");

			if (refreshToken) {
				await axios.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken });
			}
		} catch (error) {
			console.log("Logout API failed:", error);
		}

		socket.disconnect();
		sessionStorage.clear();
		dispatch(removeUser());
		dispatch(clearSecondUser());
		dispatch(clearChat());
		dispatch(clearNotifications());
		navigate("/login");
	};

	const name = usernameSession || usernameRedux;

	return (
		<nav className="Navbar" aria-label="Main">
			<Link to="/" className="brand-mark" title="Chat" aria-label="Home">
				<BrandIcon size={24} />
			</Link>

			<NavLink to="/" end className="rail-link" title="Chats" aria-label="Chats">
				<ChatIcon />
			</NavLink>

			<span className="rail-spacer" />

			<button type="button" className="rail-link" onClick={handleLogout} title="Logout" aria-label="Logout">
				<LogoutIcon />
			</button>

			<Link to="/update-profile" className="rail-avatar" title={name} aria-label="Update profile">
				<Avatar src={profileImage} alt={name} size={34} />
			</Link>
		</nav>
	);
}

export default React.memo(Navbar);
