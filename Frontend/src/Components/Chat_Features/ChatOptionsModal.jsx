import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { setChatSetting } from "../../store/settingsSlice.js";
import { disappearingChanged } from "../../store/chatSlice.js";
import { setGroupTimer } from "../../store/groupsSlice.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import { WALLPAPERS } from "./wallpapers.js";

const TIMERS = [
  [0, "Off"],
  [30, "30 seconds"],
  [300, "5 minutes"],
  [3600, "1 hour"],
  [86400, "1 day"],
  [604800, "7 days"],
];

export function WallpaperModal({ conversationId }) {
  const dispatch = useDispatch();
  const current = useSelector((state) => state.settings.chats[conversationId]?.wallpaper || "");
  const [error, setError] = useState("");

  const save = async (request) => {
    setError("");
    try {
      const res = await request();
      dispatch(setChatSetting({ conversationId, setting: res.data.data }));
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const upload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    save(() => api.post(ENDPOINTS.CHATS.WALLPAPER(conversationId), form));
  };

  return (
    <Modal title="Chat wallpaper" onClose={() => dispatch(closeModal())}>
      <div className="formRow">
        {WALLPAPERS.map(([value, label]) => (
          <button
            type="button"
            key={label}
            className={`swatch ${value ? `wp-${value}` : ""} ${current === value ? "selected" : ""}`}
            onClick={() => save(() => api.put(ENDPOINTS.CHATS.SETTING(conversationId), { wallpaper: value }))}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="formLabel">
        Or upload your own image (max 5 MB)
        <input type="file" accept="image/*" onChange={upload} />
      </label>
      {error && <p className="formError">{error}</p>}
    </Modal>
  );
}

export function DisappearingModal({ conversationId }) {
  const dispatch = useDispatch();
  const seconds = useSelector(
    (state) =>
      state.groups.list.find((group) => group.conversationId === conversationId)?.disappearingSeconds ??
      state.chat.activeChat?.disappearingSeconds ??
      0
  );
  const [error, setError] = useState("");

  const choose = async (value) => {
    setError("");
    try {
      await api.put(ENDPOINTS.CHATS.DISAPPEARING(conversationId), { seconds: value });
      dispatch(disappearingChanged({ conversationId, seconds: value }));
      dispatch(setGroupTimer({ conversationId, seconds: value }));
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  return (
    <Modal title="Disappearing messages" onClose={() => dispatch(closeModal())}>
      <p className="mutedText">New messages are deleted for everyone after the chosen time.</p>
      {TIMERS.map(([value, label]) => (
        <label key={value} className="listRow">
          <span className="grow">{label}</span>
          <input type="radio" name="timer" checked={seconds === value} onChange={() => choose(value)} />
        </label>
      ))}
      {error && <p className="formError">{error}</p>}
    </Modal>
  );
}
