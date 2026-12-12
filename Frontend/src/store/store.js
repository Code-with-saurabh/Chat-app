import { configureStore } from "@reduxjs/toolkit";
import user from "./userSlice.js";
import users from "./usersSlice.js";
import chat from "./chatSlice.js";
import notification from "./notificationSlice.js";

const store = configureStore({
  reducer: { user, users, chat, notification },
});

export default store;
