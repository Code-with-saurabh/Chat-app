const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const API_URL = `${API_BASE_URL}/api`;
export const SOCKET_URL = API_BASE_URL;

export const ENDPOINTS = {
  USERS: {
    REGISTER: "/users/register",
    LOGIN: "/users/login",
    SEARCH: "/users/search",
    ALL: "/users/allUsers",
    ME: "/users/me",
    UPDATE_PROFILE: "/users/update-profile",
    BLOCK: (id) => `/users/${id}/block`,
  },
  MESSAGES: {
    CONVERSATION: "/messages/conversation",
    BY_CONVERSATION: (id) => `/messages/conversation/${id}`,
    SEARCH: (id) => `/messages/search/${id}`,
    MEDIA: (id) => `/messages/media/${id}`,
    NOTIFICATIONS: "/messages/notifications",
    MARK_READ: "/messages/notifications/read",
  },
  GROUPS: {
    ROOT: "/groups",
    ONE: (id) => `/groups/${id}`,
    PERMISSIONS: (id) => `/groups/${id}/permissions`,
    INVITE: (id) => `/groups/${id}/invitations`,
    INVITATIONS: "/groups/invitations",
    INVITATION: (id) => `/groups/invitations/${id}`,
    INVITE_LINK: (id) => `/groups/${id}/invite-link`,
    LEAVE: (id) => `/groups/${id}/leave`,
    MEMBER: (id, userId) => `/groups/${id}/members/${userId}`,
    ADMIN: (id, userId) => `/groups/${id}/admins/${userId}`,
    REQUEST: (id, userId) => `/groups/${id}/requests/${userId}`,
    JOIN: (code) => `/groups/join/${code}`,
  },
  CHATS: {
    SETTINGS: "/chats/settings",
    SETTING: (id) => `/chats/${id}/settings`,
    WALLPAPER: (id) => `/chats/${id}/wallpaper`,
    CLEAR: (id) => `/chats/${id}/clear`,
    DISAPPEARING: (id) => `/chats/${id}/disappearing`,
    STARRED: "/chats/starred",
    PREFERENCES: "/chats/preferences",
    STATUS: "/chats/status",
  },
  AUTH: {
    REFRESH_TOKEN: "/refresh-token",
    LOGOUT: "/logout",
    LOGOUT_ALL: "/logout-all",
  },
};
