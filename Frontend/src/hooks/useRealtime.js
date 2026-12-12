import { useEffect, useRef } from "react";
import { useDispatch, useStore } from "react-redux";
import { socket } from "../socket.js";
import api from "../Utilities/axios.js";
import { ENDPOINTS } from "../constants/api.js";
import { previewText } from "../Utilities/media.js";
import { requestNotificationPermission, showDesktopNotification } from "../Utilities/desktopNotification.js";
import { setPresence, setTyping, setUsers, upsertUser } from "../store/usersSlice.js";
import { addNotification, loadNotifications, selectUnreadCount } from "../store/notificationSlice.js";
import { addMessage, messageDeleted, messageEdited, messagesLoaded, messagesSeen } from "../store/chatSlice.js";
import { markConversationRead, useOpenChat } from "./useOpenChat.js";

const RECONNECT_DELAY = 2000;

export const useRealtime = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const openChat = useOpenChat();
  const openChatRef = useRef(openChat);

  useEffect(() => {
    openChatRef.current = openChat;
  }, [openChat]);

  useEffect(() => {
    let refreshTimer = null;
    let reconnectTimer = null;
    let hasConnected = false;

    const loadUsers = () =>
      api
        .get(ENDPOINTS.USERS.ALL)
        .then((res) => dispatch(setUsers(res.data.data || [])))
        .catch((error) => console.error("Users error:", error));

    const loadAllNotifications = () =>
      api
        .get(ENDPOINTS.MESSAGES.NOTIFICATIONS)
        .then((res) => dispatch(loadNotifications(res.data.data)))
        .catch((error) => console.error("Notifications error:", error));

    const reloadMessages = () => {
      const conversationId = store.getState().chat.activeChat?.conversationId;
      if (!conversationId) return;
      api
        .get(ENDPOINTS.MESSAGES.BY_CONVERSATION(conversationId))
        .then((res) => {
          if (store.getState().chat.activeChat?.conversationId === conversationId) {
            dispatch(messagesLoaded(res.data.data || []));
          }
        })
        .catch((error) => console.error("Messages error:", error));
    };

    const openConversationId = () => store.getState().chat.activeChat?.conversationId;

    const reconnect = () => {
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => {
        api.get(ENDPOINTS.USERS.ME).then(() => socket.connect()).catch(reconnect);
      }, RECONNECT_DELAY);
    };

    const isReading = (conversationId) =>
      openConversationId() === conversationId &&
      window.location.pathname === "/" &&
      !document.hidden &&
      document.hasFocus();

    const handlers = {
      connect: () => {
        if (hasConnected) {
          loadUsers();
          loadAllNotifications();
          reloadMessages();
        }
        hasConnected = true;
      },
      disconnect: (reason) => {
        if (reason === "io server disconnect") reconnect();
      },
      connect_error: () => {
        if (!socket.active) reconnect();
      },
      userJoined: (user) => dispatch(upsertUser(user)),
      userUpdated: (user) => {
        if (user.id !== store.getState().user.id) dispatch(upsertUser(user));
      },
      userOnline: ({ userId }) => dispatch(setPresence({ userId, isOnline: true })),
      userOffline: ({ userId, lastSeen }) => dispatch(setPresence({ userId, isOnline: false, lastSeen })),
      userTyping: ({ senderId }) => dispatch(setTyping({ userId: senderId, isTyping: true })),
      userStopTyping: ({ senderId }) => dispatch(setTyping({ userId: senderId, isTyping: false })),
      receiveMessage: (message) => {
        dispatch(addMessage(message));
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(loadUsers, 300);
      },
      messageEdited: (payload) => dispatch(messageEdited(payload)),
      messageDeleted: ({ messageId }) => dispatch(messageDeleted(messageId)),
      messagesSeen: (payload) => dispatch(messagesSeen(payload)),
      newNotification: (notification) => {
        if (isReading(notification.conversationId)) {
          markConversationRead(dispatch, notification.conversationId);
          return;
        }

        dispatch(addNotification(notification));
        showDesktopNotification({
          title: notification.sender?.Username || "New message",
          body: previewText(notification.messageId),
          tag: notification.conversationId,
          onClick: () => openChatRef.current(notification.sender._id, notification.messageId._id),
        });
      },
    };

    const handleVisibility = () => {
      const conversationId = openConversationId();
      if (isReading(conversationId) && store.getState().notification.unread[conversationId]) {
        markConversationRead(dispatch, conversationId);
      }
    };

    const updateTitle = () => {
      const count = selectUnreadCount(store.getState());
      document.title = count > 0 ? `(${count}) Chat` : "Chat";
    };

    Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler));
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleVisibility);
    const unsubscribe = store.subscribe(updateTitle);

    requestNotificationPermission();
    loadUsers();
    loadAllNotifications();
    socket.connect();

    return () => {
      Object.entries(handlers).forEach(([event, handler]) => socket.off(event, handler));
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleVisibility);
      unsubscribe();
      clearTimeout(refreshTimer);
      clearTimeout(reconnectTimer);
      socket.disconnect();
      document.title = "Chat";
    };
  }, [dispatch, store]);
};
