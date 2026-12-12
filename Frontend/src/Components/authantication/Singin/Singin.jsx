import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../../../Utilities/axios.js";
import { ENDPOINTS } from "../../../constants/api.js";
import "../auth.css";
import { BrandIcon, CameraIcon, LockIcon, MailIcon, UserIcon } from "../../common/Icons.jsx";

function Singin() {
	const navigate = useNavigate();

	const [formErr, setFormErr] = useState("");
	const [loading, setLoading] = useState(false);

	const handleForm = async (e) => {
		e.preventDefault();
		setFormErr("");
		setLoading(true);

		const form = e.target;

		const username = form.username.value;
		const email = form.email.value;
		const password = form.password.value;
		const file = form.file.files[0];

		const formData = new FormData();
		formData.append("username", username);
		formData.append("email", email);
		formData.append("password", password);
		formData.append("file", file);

		try {
			const res = await axios.post(
				ENDPOINTS.USERS.REGISTER,
				formData
			);

			if (res.status === 201) {
				localStorage.setItem("name", username);
				navigate("/login");
			}
		} catch (error) {
			if (error.response) {
				setFormErr(error.response.data.message || "Registration failed");
			} else {
				setFormErr("Network error. Please try again.");
			}
			console.error("Registration error:", error);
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
				<h1>Join <em>Chat</em></h1>
				<p className="auth-sub">Create your account</p>

				<form onSubmit={handleForm}>
					<label className="field">
						<span>Username</span>
						<span className="field-box">
							<UserIcon size={16} />
							<input name="username" type="text" placeholder="Username" required />
						</span>
					</label>
					<label className="field">
						<span>Email</span>
						<span className="field-box">
							<MailIcon size={16} />
							<input name="email" type="email" placeholder="Email" required />
						</span>
					</label>
					<label className="field">
						<span>Password</span>
						<span className="field-box">
							<LockIcon size={16} />
							<input name="password" type="password" placeholder="Password" required />
						</span>
					</label>

					<input
						className="auth-file"
						name="file"
						type="file"
						id="file"
						accept="image/*"
					/>
					<label htmlFor="file" className="btn-ghost">
						<CameraIcon size={16} />
						Add an Avatar
					</label>

					<button type="submit" className="btn-primary" disabled={loading}>
						{loading ? "Registering..." : "Sign Up"}
					</button>
				</form>

				{formErr && (
					<p className="auth-error" role="alert">
						{formErr}
					</p>
				)}

				<p className="auth-switch">
					Already have an account? <Link to="/login">Login</Link>
				</p>
			</div>
		</div>
	);
}

export default Singin;
