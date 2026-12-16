import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  activeChat: null,
  messages: [],
  loadingMessages: false,
  highlightId: null,
  notice: "",
  replyingTo: null,
};

const findMessage = (state, id) => state.messages.find((message) => message._id === id);

const isForActiveChat = (state, message) =>
  String(message.conversationId) === state.activeChat?.conversationId;

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    openingChat: (state, { payload }) => ({
      ...initialState,
      activeChat: { userId: payload, conversationId: null },
      loadingMessages: true,
    }),
    openingGroup: (state, { payload }) => ({
      ...initialState,
      activeChat: { userId: null, conversationId: payload, isGroup: true },
      loadingMessages: true,
    }),
    conversationReady: (state, { payload }) => {
      state.activeChat.conversationId = payload.conversationId;
      state.activeChat.disappearingSeconds = payload.disappearingSeconds;
    },
    disappearingChanged: (state, { payload }) => {
      if (state.activeChat?.conversationId === payload.conversationId) {
        state.activeChat.disappearingSeconds = payload.seconds;
      }
    },
    setReplyingTo: (state, { payload }) => {
      state.replyingTo = payload;
    },
    messagePatched: (state, { payload }) => {
      const message = findMessage(state, payload.messageId);
      if (message) Object.assign(message, payload.changes);
    },
    messagesDelivered: (state, { payload }) => {
      const { conversationId, userId } = payload;
      if (state.activeChat?.conversationId !== conversationId) return;
      state.messages.forEach((message) => {
        if (message.sender === userId || message.deliveredTo?.includes(userId)) return;
        message.deliveredTo = [...(message.deliveredTo || []), userId];
      });
    },
    messagesLoaded: (state, { payload }) => {
      state.messages = payload;
      state.loadingMessages = false;
    },
    openFailed: (state) => {
      state.loadingMessages = false;
      state.notice = "Could not open this chat.";
    },
    addMessage: (state, { payload }) => {
      if (isForActiveChat(state, payload) && !findMessage(state, payload._id)) {
        state.messages.push(payload);
      }
    },
    confirmMessage: (state, { payload }) => {
      const { tempId, message } = payload;
      const index = state.messages.findIndex((item) => item._id === tempId);
      if (index === -1) return;
      if (findMessage(state, message._id)) state.messages.splice(index, 1);
      else state.messages[index] = message;
    },
    failMessage: (state, { payload }) => {
      const message = findMessage(state, payload);
      if (message) message.status = "failed";
    },
    removeMessage: (state, { payload }) => {
      state.messages = state.messages.filter((message) => message._id !== payload);
    },
    messageDeleted: (state, { payload }) => {
      const message = findMessage(state, payload);
      if (!message) return;
      message.isDeleted = true;
      message.text = "This message was deleted";
      message.media = null;
      message.isPinned = false;
      message.reactions = [];
    },
    messageEdited: (state, { payload }) => {
      const message = findMessage(state, payload.messageId);
      if (!message) return;
      message.text = payload.text;
      message.isEdited = true;
    },
    messagesSeen: (state, { payload }) => {
      const { conversationId, userId } = payload;
      if (state.activeChat?.conversationId !== conversationId) return;
      state.messages.forEach((message) => {
        if (message.sender === userId || message.seenBy?.includes(userId)) return;
        message.seenBy = [...(message.seenBy || []), userId];
      });
    },
    highlightMessage: (state, { payload }) => {
      state.highlightId = payload;
    },
    setNotice: (state, { payload }) => {
      state.notice = payload;
    },
    closeChat: () => initialState,
  },
});

export const {
  openingChat,
  openingGroup,
  conversationReady,
  disappearingChanged,
  setReplyingTo,
  messagePatched,
  messagesDelivered,
  messagesLoaded,
  openFailed,
  addMessage,
  confirmMessage,
  failMessage,
  removeMessage,
  messageDeleted,
  messageEdited,
  messagesSeen,
  highlightMessage,
  setNotice,
  closeChat,
} = chatSlice.actions;

export default chatSlice.reducer;
