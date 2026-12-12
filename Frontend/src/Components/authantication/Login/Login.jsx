import React, { useState } from "react";
import "../auth.css";
import { BrandIcon, LockIcon, UserIcon } from "../../common/Icons.jsx";
import { Link, useNavigate } from "react-router-dom";
import axios from '../../../Utilities/axios.js';
import { useDispatch } from "react-redux";
import { addUser } from "../../../store/userSlice";
import { ENDPOINTS } from "../../../constants/api.js";

function Login() {
	const dispatch = useDispatch();
	const navigate = useNavigate();

	const [formErr, setFormErr] = useState("");
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setFormErr("");
		setLoading(true);

		const form = e.target;
		const username = form.username.value;
		const password = form.password.value;

		try {
			const res = await axios.post(
				ENDPOINTS.USERS.LOGIN,
				{ username, password }
			);

			if (res.status === 200) {
				const { profileImage, username, id, accessToken, refreshToken } = res.data.data;

				sessionStorage.setItem("profileImage", profileImage);
				sessionStorage.setItem("Username", username);
				sessionStorage.setItem("id", id);
				sessionStorage.setItem("accessToken", accessToken);
				sessionStorage.setItem("refreshToken", refreshToken);

				localStorage.setItem("name", res.data.data.username);

				dispatch(addUser({ id, username, profileImage }));

				navigate("/");
			}
		} catch (error) {
			if (error.response) {
				if (error.response.status === 401) {
					setFormErr("Wrong password.");
				} else if (error.response.status === 404) {
					setFormErr("Username not found.");
				} else {
					setFormErr(error.response.data.message || "Login failed.");
				}
			} else {
				setFormErr("Network error. Please try again.");
			}

			console.error("Login error:", error);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="auth">
			<div className="auth-card">
				<span className="brand-mark auth-mark">
					<BrandIcon size={28} />
				</span>
				<h1>Welcome back to <em>Chat</em></h1>
				<p className="auth-sub">Sign in to your account</p>

				<form onSubmit={handleSubmit}>
					<label className="field">
						<span>Username</span>
						<span className="field-box">
							<UserIcon size={16} />
							<input name="username" type="text" placeholder="Username" required />
						</span>
					</label>
					<label className="field">
						<span>Password</span>
						<span className="field-box">
							<LockIcon size={16} />
							<input name="password" type="password" placeholder="Enter your password" required />
						</span>
					</label>

					<button type="submit" className="btn-primary" disabled={loading}>
						{loading ? "Logging in..." : "Login"}
					</button>
				</form>

				{formErr && (
					<p className="auth-error" role="alert">
						{formErr}
					</p>
				)}

				<p className="auth-switch">
					Don't have an account? <Link to="/signup">Sign Up</Link>
				</p>
			</div>
		</div>
	);
}

export default Login;
