import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { requestNotificationPermission } from "../../Utilities/desktopNotification.js";
import { playMessageSound } from "../../Utilities/sound.js";
import { setPreferences, setStatus } from "../../store/settingsSlice.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";

const OPTIONS = [
  ["message", "New message notifications"],
  ["group", "Group message notifications"],
  ["invite", "Group invitation and join notifications"],
  ["status", "Status update notifications"],
  ["sound", "Message sound"],
  ["desktop", "Browser (desktop) notifications"],
];

function SettingsModal() {
  const dispatch = useDispatch();
  const { preferences, status } = useSelector((state) => state.settings);
  const [draft, setDraft] = useState(status);
  const [message, setMessage] = useState("");

  const toggle = async (key, value) => {
    if (key === "desktop" && value) requestNotificationPermission();
    if (key === "sound" && value) playMessageSound();
    dispatch(setPreferences({ [key]: value }));
    try {
      await api.put(ENDPOINTS.CHATS.PREFERENCES, { [key]: value });
    } catch (error) {
      dispatch(setPreferences({ [key]: !value }));
      setMessage(errorMessage(error));
    }
  };

  const saveStatus = async () => {
    try {
      const res = await api.put(ENDPOINTS.CHATS.STATUS, { status: draft });
      dispatch(setStatus(res.data.data.status));
      setMessage("Status saved");
    } catch (error) {
      setMessage(errorMessage(error));
    }
  };

  return (
    <Modal title="Settings" onClose={() => dispatch(closeModal())}>
      <label className="formLabel">
        Your status
        <input className="formInput" maxLength={140} value={draft} placeholder="Available" onChange={(event) => setDraft(event.target.value)} />
      </label>
      <button type="button" className="btn-ghost" onClick={saveStatus}>Update status</button>

      <h3 className="sectionTitle">Notifications</h3>
      {OPTIONS.map(([key, label]) => (
        <label key={key} className="listRow">
          <span className="grow">{label}</span>
          <input type="checkbox" checked={preferences[key]} onChange={(event) => toggle(key, event.target.checked)} />
        </label>
      ))}
      {preferences.desktop && window.Notification?.permission === "denied" && (
        <p className="mutedText">The browser has blocked notifications for this site. Allow them in the browser settings.</p>
      )}
      {message && <p className="mutedText" role="status">{message}</p>}
    </Modal>
  );
}

export default SettingsModal;
