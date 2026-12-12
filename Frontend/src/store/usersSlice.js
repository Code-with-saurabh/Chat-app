import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  list: [],
  loaded: false,
  typingIds: [],
};

const findUser = (state, id) => state.list.find((user) => user.id === id);

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setUsers: (state, { payload }) => {
      state.list = payload;
      state.loaded = true;
    },
    upsertUser: (state, { payload }) => {
      const user = findUser(state, payload.id);
      if (user) Object.assign(user, payload);
      else state.list.push({ conversationId: null, lastMessage: null, ...payload });
    },
    setPresence: (state, { payload }) => {
      const { userId, ...presence } = payload;
      const user = findUser(state, userId);
      if (user) Object.assign(user, presence);
      if (!presence.isOnline) state.typingIds = state.typingIds.filter((id) => id !== userId);
    },
    setTyping: (state, { payload }) => {
      const { userId, isTyping } = payload;
      state.typingIds = state.typingIds.filter((id) => id !== userId);
      if (isTyping) state.typingIds.push(userId);
    },
    clearUsers: () => initialState,
  },
});

export const { setUsers, upsertUser, setPresence, setTyping, clearUsers } = usersSlice.actions;
export default usersSlice.reducer;
