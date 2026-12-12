const KEYS = {
  id: "id",
  username: "Username",
  profileImage: "profileImage",
  accessToken: "accessToken",
  refreshToken: "refreshToken",
};

export const getAccessToken = () => sessionStorage.getItem(KEYS.accessToken);
export const getRefreshToken = () => sessionStorage.getItem(KEYS.refreshToken);
export const getUserId = () => sessionStorage.getItem(KEYS.id) || "";

export const readAccount = () => ({
  id: getUserId(),
  username: sessionStorage.getItem(KEYS.username) || "",
  profileImage: sessionStorage.getItem(KEYS.profileImage) || "",
});

export const saveAccount = ({ id, username, profileImage }) => {
  sessionStorage.setItem(KEYS.id, id);
  sessionStorage.setItem(KEYS.username, username);
  sessionStorage.setItem(KEYS.profileImage, profileImage || "");
};

export const saveTokens = ({ accessToken, refreshToken }) => {
  if (accessToken) sessionStorage.setItem(KEYS.accessToken, accessToken);
  if (refreshToken) sessionStorage.setItem(KEYS.refreshToken, refreshToken);
};

export const clearSession = () => sessionStorage.clear();

export const isTokenExpired = (token) => {
  try {
    const encoded = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(encoded)).exp * 1000 < Date.now();
  } catch {
    return true;
  }
};
