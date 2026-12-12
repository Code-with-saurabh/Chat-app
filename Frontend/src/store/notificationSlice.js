import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  notifications: [],
  unreadCount: 0,
  conversationUnread: {}
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    addNotification: (state, action) => {
      const notification = action.payload;

      state.notifications.unshift(notification);
      state.unreadCount += 1;

      const convId = notification.conversationId;

      state.conversationUnread[convId] =
        (state.conversationUnread[convId] || 0) + 1;
    },

    loadUnread: (state, action) => {
      const { notifications, unreadCount } = action.payload;
      state.unreadCount = unreadCount;
      state.conversationUnread = {};
      notifications
        .filter((n) => !n.isRead && n.conversationId)
        .forEach((n) => {
          state.conversationUnread[n.conversationId] =
            (state.conversationUnread[n.conversationId] || 0) + 1;
        });
    },

    markConversationRead: (state, action) => {
      const convId = action.payload;
      if (convId === "all") {
        state.unreadCount = 0;
        state.conversationUnread = {};
        return;
      }

      const unreadForThisConv =
        state.conversationUnread[convId] || 0;

      state.unreadCount -= unreadForThisConv;
      state.conversationUnread[convId] = 0;
    },

    clearNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
      state.conversationUnread = {};
    }
  }
});

export const {
  addNotification,
  loadUnread,
  markConversationRead,
  clearNotifications
} = notificationSlice.actions;

export default notificationSlice.reducer;
