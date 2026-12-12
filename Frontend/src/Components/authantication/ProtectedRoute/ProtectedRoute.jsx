import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { clearSession, getAccessToken, getRefreshToken, isTokenExpired } from "../../../Utilities/session.js";
import { useRealtime } from "../../../hooks/useRealtime.js";
import NotificationToast from "../../Notifications/NotificationToast.jsx";

const Session = () => {
  useRealtime();
  return (
    <>
      <Outlet />
      <NotificationToast />
    </>
  );
};

const isSignedIn = () => {
  const access = getAccessToken();
  const refresh = getRefreshToken();
  return Boolean((access && !isTokenExpired(access)) || (refresh && !isTokenExpired(refresh)));
};

const ProtectedRoute = () => {
  if (!isSignedIn()) {
    clearSession();
    return <Navigate to="/login" replace />;
  }

  return <Session />;
};

export default ProtectedRoute;
