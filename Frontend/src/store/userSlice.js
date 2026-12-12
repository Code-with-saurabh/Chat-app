import { createSlice } from "@reduxjs/toolkit";
import { readAccount } from "../Utilities/session.js";

const userSlice = createSlice({
  name: "user",
  initialState: readAccount,
  reducers: {
    setUser: (state, { payload }) => ({
      id: payload.id,
      username: payload.username,
      profileImage: payload.profileImage || "",
    }),
    removeUser: () => ({ id: "", username: "", profileImage: "" }),
  },
});

export const { setUser, removeUser } = userSlice.actions;
export default userSlice.reducer;
