import { configureStore } from "@reduxjs/toolkit";
import user from "./userSlice.js";
import users from "./usersSlice.js";
import chat from "./chatSlice.js";
import notification from "./notificationSlice.js";
import groups from "./groupsSlice.js";
import settings from "./settingsSlice.js";
import ui from "./uiSlice.js";

const store = configureStore({
  reducer: { user, users, chat, notification, groups, settings, ui },
});

export default store;
