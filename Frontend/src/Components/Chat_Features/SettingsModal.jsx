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
  ["message", "New messages", "Alert me when someone sends me a message"],
  ["group", "Group messages", "Alert me about messages in groups"],
  ["invite", "Group invitations", "Invitations and join requests"],
  ["status", "Status updates", "When a contact changes their status"],
  ["sound", "Message sound", "Play a sound for new messages"],
  ["desktop", "Desktop notifications", "Show alerts from the browser"],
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
      <h3 className="sectionTitle">Your status</h3>
      <div className="formRow">
        <input
          className="formInput statusInput"
          maxLength={140}
          value={draft}
          placeholder="Available"
          aria-label="Your status"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="button" className="btn-primary" onClick={saveStatus} disabled={draft === status}>Save</button>
      </div>

      <h3 className="sectionTitle">Notifications</h3>
      <div className="sectionCard">
        {OPTIONS.map(([key, label, hint]) => (
          <label key={key} className="listRow">
            <span className="grow">
              {label}
              <small>{hint}</small>
            </span>
            <input type="checkbox" className="srOnly" checked={preferences[key]} onChange={(event) => toggle(key, event.target.checked)} />
            <span className="toggle" aria-hidden="true" />
          </label>
        ))}
      </div>
      {preferences.desktop && window.Notification?.permission === "denied" && (
        <p className="mutedText">The browser has blocked notifications for this site. Allow them in the browser settings.</p>
      )}
      {message && <p className="mutedText" role="status">{message}</p>}
    </Modal>
  );
}

export default SettingsModal;
