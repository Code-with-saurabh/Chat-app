import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  chats: {},
  preferences: { message: true, group: true, invite: true, status: true, sound: true, desktop: true },
  status: "",
  blocked: [],
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    loadSettings: (state, { payload }) => {
      state.chats = payload.chats;
      state.preferences = { ...initialState.preferences, ...payload.preferences };
      state.status = payload.status;
      state.blocked = payload.blocked || [];
    },
    setBlocked: (state, { payload }) => {
      state.blocked = payload;
    },
    setChatSetting: (state, { payload }) => {
      state.chats[payload.conversationId] = payload.setting;
    },
    setPreferences: (state, { payload }) => {
      state.preferences = { ...state.preferences, ...payload };
    },
    setStatus: (state, { payload }) => {
      state.status = payload;
    },
    clearSettings: () => initialState,
  },
});

export const { loadSettings, setChatSetting, setPreferences, setStatus, setBlocked, clearSettings } = settingsSlice.actions;
export default settingsSlice.reducer;
