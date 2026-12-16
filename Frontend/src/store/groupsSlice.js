import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  list: [],
  loaded: false,
  invitations: { received: [], sent: [] },
  typing: {},
};

const groupsSlice = createSlice({
  name: "groups",
  initialState,
  reducers: {
    setGroups: (state, { payload }) => {
      state.list = payload;
      state.loaded = true;
    },
    setInvitations: (state, { payload }) => {
      state.invitations = payload;
    },
    setGroupTimer: (state, { payload }) => {
      const group = state.list.find((item) => item.conversationId === payload.conversationId);
      if (group) group.disappearingSeconds = payload.seconds;
    },
    setGroupTyping: (state, { payload }) => {
      const { conversationId, userId, isTyping } = payload;
      const others = (state.typing[conversationId] || []).filter((id) => id !== userId);
      state.typing[conversationId] = isTyping ? [...others, userId] : others;
    },
    clearGroups: () => initialState,
  },
});

export const { setGroups, setInvitations, setGroupTimer, setGroupTyping, clearGroups } = groupsSlice.actions;
export default groupsSlice.reducer;
