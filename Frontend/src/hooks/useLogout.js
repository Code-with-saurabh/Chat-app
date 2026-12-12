import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../Utilities/axios.js";
import { ENDPOINTS } from "../constants/api.js";
import { clearSession, getRefreshToken } from "../Utilities/session.js";
import { removeUser } from "../store/userSlice.js";
import { closeChat } from "../store/chatSlice.js";
import { clearUsers } from "../store/usersSlice.js";
import { clearNotifications } from "../store/notificationSlice.js";

export const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useCallback(
    async ({ everywhere = false } = {}) => {
      try {
        if (everywhere) await api.post(ENDPOINTS.AUTH.LOGOUT_ALL);
        else await api.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken: getRefreshToken() });
      } catch (error) {
        if (everywhere) throw error;
        console.error("Logout API failed:", error);
      }

      clearSession();
      dispatch(removeUser());
      dispatch(closeChat());
      dispatch(clearUsers());
      dispatch(clearNotifications());
      navigate("/login");
    },
    [dispatch, navigate]
  );
};
