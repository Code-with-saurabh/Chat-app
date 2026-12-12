import React from "react";
import "./auth.css";
import Logo from "../common/Logo.jsx";
import ThemeSwitcher from "../common/ThemeSwitcher.jsx";

const AuthLayout = ({ title, subtitle, children }) => (
  <div className="auth">
    <div className="auth-theme">
      <ThemeSwitcher placement="below" />
    </div>
    <div className="auth-card">
      <Logo size={56} />
      <h1>{title}</h1>
      <p className="auth-sub">{subtitle}</p>
      {children}
    </div>
  </div>
);

export default AuthLayout;
