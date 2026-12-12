import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../AuthLayout.jsx";
import api, { errorMessage } from "../../../Utilities/axios.js";
import { ENDPOINTS } from "../../../constants/api.js";
import { MAX_AVATAR_BYTES, MIN_PASSWORD_LENGTH } from "../../../constants/limits.js";
import Avatar from "../../common/Avatar.jsx";
import { CameraIcon, LockIcon, MailIcon, UserIcon } from "../../common/Icons.jsx";

function Signup() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState(null);

  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo]);

  const handlePhoto = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > MAX_AVATAR_BYTES) {
      setError("Profile picture must be 5 MB or smaller.");
      return;
    }
    setError("");
    setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const { username, email, password } = event.target;
    const data = new FormData();
    data.append("username", username.value);
    data.append("email", email.value);
    data.append("password", password.value);
    if (photo) data.append("file", photo.file);

    try {
      await api.post(ENDPOINTS.USERS.REGISTER, data);
      navigate("/login", { state: { registered: true } });
    } catch (requestError) {
      setError(errorMessage(requestError, "Registration failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={<>Join <em>Chat</em></>} subtitle="Create your account">
      <form onSubmit={handleSubmit}>
        <label className="field">
          <span>Username</span>
          <span className="field-box">
            <UserIcon size={16} />
            <input name="username" type="text" placeholder="Username" minLength={3} maxLength={30} required />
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
            <input name="password" type="password" placeholder="Password" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} required />
          </span>
        </label>

        <input className="auth-file" type="file" id="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handlePhoto} />
        <label htmlFor="file" className="btn-ghost">
          {photo ? <Avatar src={photo.url} alt="avatar" size={26} /> : <CameraIcon size={16} />}
          {photo ? "Change Avatar" : "Add an Avatar"}
        </label>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Registering..." : "Sign Up"}
        </button>
      </form>

      {error && <p className="auth-error" role="alert">{error}</p>}

      <p className="auth-switch">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </AuthLayout>
  );
}

export default Signup;
