import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import AuthLayout from "../AuthLayout.jsx";
import api, { errorMessage } from "../../../Utilities/axios.js";
import { ENDPOINTS } from "../../../constants/api.js";
import { setUser } from "../../../store/userSlice.js";
import { saveAccount, saveTokens } from "../../../Utilities/session.js";
import { LockIcon, UserIcon } from "../../common/Icons.jsx";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const { username, password } = event.target;

    try {
      const res = await api.post(ENDPOINTS.USERS.LOGIN, { username: username.value, password: password.value });
      const account = res.data.data;

      saveTokens(account);
      saveAccount(account);
      dispatch(setUser(account));
      const next = sessionStorage.getItem("afterLogin");
      sessionStorage.removeItem("afterLogin");
      navigate(next || "/");
    } catch (requestError) {
      setError(errorMessage(requestError, "Login failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={<>Welcome back to <em>Chat</em></>} subtitle="Sign in to your account">
      {state?.registered && <p className="auth-success">Account created. Please sign in.</p>}

      <form onSubmit={handleSubmit}>
        <label className="field">
          <span>Username</span>
          <span className="field-box">
            <UserIcon size={16} />
            <input name="username" type="text" placeholder="Username" autoComplete="username" required />
          </span>
        </label>
        <label className="field">
          <span>Password</span>
          <span className="field-box">
            <LockIcon size={16} />
            <input name="password" type="password" placeholder="Enter your password" autoComplete="current-password" required />
          </span>
        </label>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {error && <p className="auth-error" role="alert">{error}</p>}

      <p className="auth-switch">
        Don't have an account? <Link to="/signup">Sign Up</Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
