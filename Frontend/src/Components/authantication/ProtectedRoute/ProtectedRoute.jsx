import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import ModalHost from "../../Chat_Features/ModalHost.jsx";
import { clearSession, getAccessToken, getRefreshToken, isTokenExpired } from "../../../Utilities/session.js";
import { useRealtime } from "../../../hooks/useRealtime.js";
import NotificationToast from "../../Notifications/NotificationToast.jsx";

const Session = () => {
  useRealtime();
  return (
    <>
      <Outlet />
      <NotificationToast />
      <ModalHost />
    </>
  );
};

const isSignedIn = () => {
  const access = getAccessToken();
  const refresh = getRefreshToken();
  return Boolean((access && !isTokenExpired(access)) || (refresh && !isTokenExpired(refresh)));
};

const ProtectedRoute = () => {
  const { pathname } = useLocation();

  if (!isSignedIn()) {
    clearSession();
    // Remember an invite link so login can return to it.
    if (pathname.startsWith("/join/")) sessionStorage.setItem("afterLogin", pathname);
    return <Navigate to="/login" replace />;
  }

  return <Session />;
};

export default ProtectedRoute;
