import axios from "axios";
import { API_URL, ENDPOINTS } from "../constants/api";
import { clearSession, getAccessToken, getRefreshToken, saveTokens } from "./session";

const PUBLIC_ENDPOINTS = [ENDPOINTS.USERS.LOGIN, ENDPOINTS.USERS.REGISTER];

const instance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

let pendingRefresh = null;

const refreshAccessToken = () => {
  pendingRefresh ??= axios
    .post(`${API_URL}${ENDPOINTS.AUTH.REFRESH_TOKEN}`, { refreshToken: getRefreshToken() })
    .then((res) => saveTokens(res.data.data))
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
};

instance.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const canRefresh =
      error.response?.status === 401 && !request._retry && !PUBLIC_ENDPOINTS.includes(request.url);

    if (!canRefresh) return Promise.reject(error);

    request._retry = true;

    try {
      await refreshAccessToken();
    } catch (refreshError) {
      clearSession();
      window.location.href = "/login";
      return Promise.reject(refreshError);
    }

    return instance(request);
  }
);

export const errorMessage = (error, fallback = "Something went wrong.") =>
  error.response ? error.response.data?.message || fallback : "Network error. Please try again.";

export default instance;
