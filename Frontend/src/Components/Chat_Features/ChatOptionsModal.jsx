import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { setChatSetting } from "../../store/settingsSlice.js";
import { disappearingChanged } from "../../store/chatSlice.js";
import { setGroupTimer } from "../../store/groupsSlice.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import { CheckIcon, ImageIcon } from "../common/Icons.jsx";
import { WALLPAPERS } from "./wallpapers.js";

const TIMERS = [
  [0, "Off", "Messages stay in the chat."],
  [30, "30 seconds", "For quick, temporary messages."],
  [300, "5 minutes", "Messages disappear after 5 minutes."],
  [3600, "1 hour", "Messages disappear after 1 hour."],
  [86400, "24 hours", "Messages disappear after 1 day."],
  [604800, "7 days", "Messages disappear after 7 days."],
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
    <Modal
      title="Chat wallpaper"
      onClose={() => dispatch(closeModal())}
      footer={<button type="button" className="btn-primary" onClick={() => dispatch(closeModal())}>Done</button>}
    >
      <h3 className="sectionTitle">Colours</h3>
      <div className="swatchGrid">
        {WALLPAPERS.map(([value, label]) => (
          <button
            type="button"
            key={label}
            className={`swatch ${value ? `wp-${value}` : ""} ${current === value ? "selected" : ""}`}
            aria-pressed={current === value}
            onClick={() => save(() => api.put(ENDPOINTS.CHATS.SETTING(conversationId), { wallpaper: value }))}
          >
            {current === value && <span className="swatchTick"><CheckIcon size={12} /></span>}
            <span className="swatchLabel">{label}</span>
          </button>
        ))}
      </div>

      <h3 className="sectionTitle">Your own image</h3>
      <label className="uploadBox">
        <ImageIcon size={22} />
        <span>Choose an image</span>
        <small>JPG, PNG or WebP, up to 5 MB</small>
        <input type="file" accept="image/*" className="srOnly" onChange={upload} />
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
    <Modal title="Disappearing messages" size="sm" onClose={() => dispatch(closeModal())}>
      <p className="mutedText">New messages in this chat are deleted for everyone after the time you choose.</p>
      <div className="sectionCard">
        {TIMERS.map(([value, label, hint]) => (
          <label key={value} className="listRow">
            <span className="grow">
              {label}
              <small>{hint}</small>
            </span>
            <input type="radio" name="timer" className="srOnly" checked={seconds === value} onChange={() => choose(value)} />
            <span className={`checkMark ${seconds === value ? "on" : ""}`}><CheckIcon size={12} /></span>
          </label>
        ))}
      </div>
      {error && <p className="formError">{error}</p>}
    </Modal>
  );
}
