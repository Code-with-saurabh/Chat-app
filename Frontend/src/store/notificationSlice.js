import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  unread: {},
  toast: null,
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    loadNotifications: (state, { payload }) => {
      state.items = payload.notifications;
      state.unread = {};
      payload.unread.forEach(({ conversationId }) => {
        state.unread[conversationId] = (state.unread[conversationId] || 0) + 1;
      });
    },
    addNotification: (state, { payload }) => {
      state.items = [payload, ...state.items].slice(0, 50);
      state.unread[payload.conversationId] = (state.unread[payload.conversationId] || 0) + 1;
      state.toast = payload;
    },
    hideToast: (state) => {
      state.toast = null;
    },
    markRead: (state, { payload }) => {
      state.items.forEach((item) => {
        if (!payload || item.conversationId === payload) item.isRead = true;
      });
      if (payload) delete state.unread[payload];
      else state.unread = {};
      if (!payload || state.toast?.conversationId === payload) state.toast = null;
    },
    clearNotifications: () => initialState,
  },
});

export const selectUnreadCount = (state) =>
  Object.values(state.notification.unread).reduce((total, count) => total + count, 0);

export const { loadNotifications, addNotification, hideToast, markRead, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
