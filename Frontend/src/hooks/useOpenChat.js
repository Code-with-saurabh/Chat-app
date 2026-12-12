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
} from "../store/chatSlice.js";
import { markRead } from "../store/notificationSlice.js";

let latestRequest = 0;

export const markConversationRead = (dispatch, conversationId) => {
  dispatch(markRead(conversationId));
  api
    .put(ENDPOINTS.MESSAGES.MARK_READ, { conversationId })
    .catch((error) => console.error("Mark read error:", error));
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
        const conversation = await api.post(ENDPOINTS.MESSAGES.CONVERSATION, { receiverId: userId });
        if (request !== latestRequest) return;

        const conversationId = conversation.data.data._id;
        dispatch(conversationReady(conversationId));

        const messages = await api.get(ENDPOINTS.MESSAGES.BY_CONVERSATION(conversationId));
        if (request !== latestRequest) return;

        dispatch(messagesLoaded(messages.data.data || []));
        dispatch(highlightMessage(messageId));
        markConversationRead(dispatch, conversationId);
      } catch (error) {
        console.error("Open chat error:", error);
        if (request === latestRequest) dispatch(openFailed());
      }
    },
    [dispatch, navigate]
  );
};
