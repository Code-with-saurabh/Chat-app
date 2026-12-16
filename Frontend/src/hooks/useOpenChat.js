import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../Utilities/axios.js";
import { ENDPOINTS } from "../constants/api.js";
import {
  conversationReady,
  highlightMessage,
  messagesLoaded,
  openFailed,
  openingChat,
  openingGroup,
} from "../store/chatSlice.js";
import { markRead } from "../store/notificationSlice.js";
import { openModal } from "../store/uiSlice.js";

let latestRequest = 0;

export const markConversationRead = (dispatch, conversationId) => {
  dispatch(markRead(conversationId));
  api
    .put(ENDPOINTS.MESSAGES.MARK_READ, { conversationId })
    .catch((error) => console.error("Mark read error:", error));
};

export const markSystemRead = (dispatch) => {
  dispatch(markRead("system"));
  api
    .put(ENDPOINTS.MESSAGES.MARK_READ, { system: true })
    .catch((error) => console.error("Mark read error:", error));
};

const loadMessages = async (dispatch, request, conversationId, messageId) => {
  const messages = await api.get(ENDPOINTS.MESSAGES.BY_CONVERSATION(conversationId));
  if (request !== latestRequest) return;

  dispatch(messagesLoaded(messages.data.data || []));
  dispatch(highlightMessage(messageId));
  markConversationRead(dispatch, conversationId);
};

const reportOpenError = (dispatch, request, error) => {
  console.error("Open chat error:", error);
  if (request === latestRequest) dispatch(openFailed());
};

export const useOpenChat = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useCallback(
    async (userId, messageId = null) => {
      const request = ++latestRequest;
      if (window.location.pathname !== "/") navigate("/");
      dispatch(openingChat(userId));

      try {
        const res = await api.post(ENDPOINTS.MESSAGES.CONVERSATION, { receiverId: userId });
        if (request !== latestRequest) return;

        const { _id: conversationId, disappearingSeconds } = res.data.data;
        dispatch(conversationReady({ conversationId, disappearingSeconds }));
        await loadMessages(dispatch, request, conversationId, messageId);
      } catch (error) {
        reportOpenError(dispatch, request, error);
      }
    },
    [dispatch, navigate]
  );
};

export const useOpenGroup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useCallback(
    async (conversationId, messageId = null) => {
      const request = ++latestRequest;
      if (window.location.pathname !== "/") navigate("/");
      dispatch(openingGroup(conversationId));

      try {
        await loadMessages(dispatch, request, conversationId, messageId);
      } catch (error) {
        reportOpenError(dispatch, request, error);
      }
    },
    [dispatch, navigate]
  );
};

export const useOpenNotification = () => {
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  const openGroup = useOpenGroup();

  return useCallback(
    (notification) => {
      const { type, sender, messageId, conversationId, groupId } = notification;

      if (type === "invite") {
        markSystemRead(dispatch);
        dispatch(openModal({ name: "invitations" }));
      } else if (type === "join_request") {
        markSystemRead(dispatch);
        dispatch(openModal({ name: "groupInfo", groupId }));
      } else if (type === "group_info") {
        markSystemRead(dispatch);
        openGroup(groupId);
      } else if (type === "group_message" || type === "mention") {
        openGroup(conversationId, messageId?._id);
      } else {
        if (type === "status") markSystemRead(dispatch);
        openChat(sender._id, messageId?._id);
      }
    },
    [dispatch, openChat, openGroup]
  );
};
