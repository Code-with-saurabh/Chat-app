import { useEffect, useRef } from "react";
import { useDispatch, useStore } from "react-redux";
import { socket } from "../socket.js";
import api from "../Utilities/axios.js";
import { ENDPOINTS } from "../constants/api.js";
import { previewText } from "../Utilities/media.js";
import { requestNotificationPermission, showDesktopNotification } from "../Utilities/desktopNotification.js";
import { isSilenced, notificationTitle } from "../Utilities/notificationRules.js";
import { playMessageSound } from "../Utilities/sound.js";
import { setPresence, setTyping, setUsers, upsertUser } from "../store/usersSlice.js";
import { addNotification, loadNotifications, selectUnreadCount } from "../store/notificationSlice.js";
import {
  addMessage,
  closeChat,
  disappearingChanged,
  messageDeleted,
  messageEdited,
  messagePatched,
  messagesDelivered,
  messagesLoaded,
  messagesSeen,
  removeMessage,
} from "../store/chatSlice.js";
import { setGroups, setGroupTimer, setGroupTyping, setInvitations } from "../store/groupsSlice.js";
import { loadSettings, setChatSetting } from "../store/settingsSlice.js";
import { markConversationRead, useOpenNotification } from "./useOpenChat.js";

const RECONNECT_DELAY = 2000;

export const useRealtime = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const openNotification = useOpenNotification();
  const openRef = useRef(openNotification);

  useEffect(() => {
    openRef.current = openNotification;
  }, [openNotification]);

  useEffect(() => {
    let refreshTimer = null;
    let reconnectTimer = null;
    let hasConnected = false;

    const load = (url, action, label) =>
      api
        .get(url)
        .then((res) => dispatch(action(res.data.data)))
        .catch((error) => console.error(`${label} error:`, error));

    const loadUsers = () => load(ENDPOINTS.USERS.ALL, setUsers, "Users");
    const loadInvitations = () => load(ENDPOINTS.GROUPS.INVITATIONS, setInvitations, "Invitations");
    const loadAllSettings = () => load(ENDPOINTS.CHATS.SETTINGS, loadSettings, "Settings");
    const loadAllNotifications = () =>
      load(ENDPOINTS.MESSAGES.NOTIFICATIONS, loadNotifications, "Notifications");

    const loadGroups = async () => {
      await load(ENDPOINTS.GROUPS.ROOT, setGroups, "Groups");
      const { activeChat } = store.getState().chat;
      const { list, loaded } = store.getState().groups;
      if (loaded && activeChat?.isGroup && !list.some((g) => g.conversationId === activeChat.conversationId)) {
        dispatch(closeChat());
      }
    };

    const refreshLists = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        loadUsers();
        loadGroups();
      }, 300);
    };

    const loadEverything = () => {
      loadUsers();
      loadGroups();
      loadInvitations();
      loadAllSettings();
      loadAllNotifications();
    };

    const openConversationId = () => store.getState().chat.activeChat?.conversationId;

    const reloadMessages = () => {
      const conversationId = openConversationId();
      if (!conversationId) return;
      api
        .get(ENDPOINTS.MESSAGES.BY_CONVERSATION(conversationId))
        .then((res) => {
          if (openConversationId() === conversationId) dispatch(messagesLoaded(res.data.data || []));
        })
        .catch((error) => console.error("Messages error:", error));
    };

    const reconnect = () => {
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => {
        api.get(ENDPOINTS.USERS.ME).then(() => socket.connect()).catch(reconnect);
      }, RECONNECT_DELAY);
    };

    const isReading = (conversationId) =>
      Boolean(conversationId) &&
      openConversationId() === conversationId &&
      window.location.pathname === "/" &&
      !document.hidden &&
      document.hasFocus();

    const handlers = {
      connect: () => {
        if (hasConnected) {
          loadEverything();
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
      groupTyping: (payload) => dispatch(setGroupTyping(payload)),
      receiveMessage: (message) => {
        dispatch(addMessage(message));
        refreshLists();
      },
      messageEdited: (payload) => {
        dispatch(messageEdited(payload));
        refreshLists();
      },
      messageDeleted: ({ messageId }) => {
        dispatch(messageDeleted(messageId));
        refreshLists();
      },
      messageRemoved: ({ messageId }) => {
        dispatch(removeMessage(messageId));
        refreshLists();
      },
      messagePatched: (payload) => dispatch(messagePatched(payload)),
      messagesDelivered: (payload) => dispatch(messagesDelivered(payload)),
      messagesSeen: (payload) => dispatch(messagesSeen(payload)),
      groupsChanged: loadGroups,
      invitationsChanged: loadInvitations,
      chatSettingsChanged: (payload) => dispatch(setChatSetting(payload)),
      disappearingChanged: (payload) => {
        dispatch(disappearingChanged(payload));
        dispatch(setGroupTimer(payload));
      },
      newNotification: (notification) => {
        if (isReading(notification.conversationId)) {
          markConversationRead(dispatch, notification.conversationId);
          return;
        }

        const { settings } = store.getState();
        const silent = isSilenced(notification, settings);
        dispatch(addNotification({ ...notification, silent }));
        if (silent) return;

        if (settings.preferences.sound) playMessageSound();
        if (settings.preferences.desktop) {
          showDesktopNotification({
            title: notificationTitle(notification),
            body: notification.text || previewText(notification.messageId),
            tag: notification.conversationId || notification._id,
            onClick: () => openRef.current(notification),
          });
        }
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
      document.title = count > 0 ? `(${count}) Chat Karo` : "Chat Karo – Free Real-Time Chat";
    };

    Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler));
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleVisibility);
    const unsubscribe = store.subscribe(updateTitle);

    requestNotificationPermission();
    loadEverything();
    socket.connect();

    return () => {
      Object.entries(handlers).forEach(([event, handler]) => socket.off(event, handler));
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleVisibility);
      unsubscribe();
      clearTimeout(refreshTimer);
      clearTimeout(reconnectTimer);
      socket.disconnect();
      document.title = "Chat Karo – Free Real-Time Chat";
    };
  }, [dispatch, store]);
};
