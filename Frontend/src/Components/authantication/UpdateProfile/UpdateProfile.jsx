import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import "./UpdateProfile.css";
import api, { errorMessage } from "../../../Utilities/axios.js";
import { ENDPOINTS } from "../../../constants/api.js";
import { MAX_AVATAR_BYTES, MIN_PASSWORD_LENGTH } from "../../../constants/limits.js";
import { setUser } from "../../../store/userSlice.js";
import { saveAccount, saveTokens } from "../../../Utilities/session.js";
import { mediaUrl } from "../../../Utilities/media.js";
import Avatar from "../../common/Avatar.jsx";
import Navbar from "../../Pages/Home_Components/Navbar.jsx";
import PasswordFields from "./PasswordFields.jsx";
import { useLogout } from "../../../hooks/useLogout.js";
import { BackIcon, CameraIcon, MailIcon, UserIcon } from "../../common/Icons.jsx";

const EMPTY_PASSWORDS = { currentPassword: "", password: "" };

const UpdateProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const logout = useLogout();
  const [saved, setSaved] = useState({ username: "", email: "" });
  const [removePhoto, setRemovePhoto] = useState(false);
  const [form, setForm] = useState({ username: "", email: "" });
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const [savedImage, setSavedImage] = useState("");
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api
      .get(ENDPOINTS.USERS.ME)
      .then((res) => {
        const { username, email, profileImage } = res.data.data;
        setForm({ username, email });
        setSaved({ username, email });
        setSavedImage(profileImage || "");
      })
      .catch((requestError) => setError(errorMessage(requestError, "Failed to load profile.")))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo]);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handlePhoto = (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_AVATAR_BYTES) {
      setError("Profile picture must be 5 MB or smaller.");
      return;
    }
    setError("");
    setRemovePhoto(false);
    setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (passwords.password && passwords.password.length < MIN_PASSWORD_LENGTH) {
      setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }

    setSaving(true);

    const data = new FormData();
    data.append("username", form.username);
    data.append("email", form.email);
    if (passwords.password) {
      data.append("password", passwords.password);
      data.append("currentPassword", passwords.currentPassword);
    }
    if (photo) data.append("file", photo.file);
    if (removePhoto) data.append("removePhoto", "true");

    try {
      const res = await api.post(ENDPOINTS.USERS.UPDATE_PROFILE, data);
      const account = res.data.data;

      saveTokens(account);
      saveAccount(account);
      dispatch(setUser(account));
      setForm({ username: account.username, email: account.email });
      setSaved({ username: account.username, email: account.email });
      setRemovePhoto(false);
      setSavedImage(account.profileImage || "");
      setPhoto(null);
      setPasswords(EMPTY_PASSWORDS);
      setSuccess("Profile updated.");
    } catch (requestError) {
      setError(errorMessage(requestError, "Could not update profile."));
    } finally {
      setSaving(false);
    }
  };

  const discardPhoto = () => {
    if (photo) setPhoto(null);
    else setRemovePhoto(true);
  };

  const logoutEverywhere = () =>
    logout({ everywhere: true }).catch((requestError) =>
      setError(errorMessage(requestError, "Could not log out from all devices."))
    );

  const avatarSource = removePhoto ? "" : photo?.url || mediaUrl(savedImage);
  const hasChanges =
    Boolean(photo || removePhoto || passwords.password) ||
    form.username !== saved.username ||
    form.email !== saved.email;

  return (
    <div className="UP-page">
      <Navbar />

      <main className="panel">
        <header className="panel-header">
          <button type="button" className="icon-btn" onClick={() => navigate("/")} aria-label="Go back">
            <BackIcon />
          </button>
          <h1>Update profile</h1>
          <span className="spacer" />
          <button type="submit" form="UP-form" className="btn-primary" disabled={loading || saving || !hasChanges}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </header>

        {loading ? (
          <p className="UP-loading">Loading your profile...</p>
        ) : (
          <div className="UP-body">
            <form id="UP-form" onSubmit={handleSubmit} className="UP-form">
              <h2>My Profile</h2>
              <p className="UP-intro">Your changes apply across your account right away.</p>

              <div className="UP-row">
                <span className="UP-label">Avatar</span>
                <div>
                  <div className="UP-avatar-wrap">
                    <Avatar key={avatarSource} src={avatarSource} alt={form.username} size={96} />
                    <label className="icon-btn UP-avatar-edit" title="Change profile picture">
                      <CameraIcon size={15} />
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={handlePhoto} />
                    </label>
                  </div>
                  {(photo || removePhoto) && <p className="UP-hint">Save to apply your photo change.</p>}
                  {avatarSource && (
                    <button type="button" className="UP-link" onClick={discardPhoto}>
                      {photo ? "Discard new photo" : "Remove photo"}
                    </button>
                  )}
                </div>
              </div>

              <div className="UP-row">
                <label htmlFor="username" className="UP-label">Username</label>
                <span className="UP-input">
                  <UserIcon size={16} />
                  <input id="username" name="username" type="text" value={form.username} onChange={handleChange} maxLength={30} required />
                </span>
              </div>

              <div className="UP-row">
                <label htmlFor="email" className="UP-label">Email</label>
                <span className="UP-input">
                  <MailIcon size={16} />
                  <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
                </span>
              </div>

              <PasswordFields values={passwords} onChange={setPasswords} />

              {error && <p className="UP-error" role="alert">{error}</p>}
              {success && <p className="UP-success" role="status">{success}</p>}

              <div className="UP-row">
                <span className="UP-label">Security</span>
                <div>
                  <button type="button" className="btn-ghost" onClick={logoutEverywhere}>Log out from all devices</button>
                </div>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};

export default UpdateProfile;
