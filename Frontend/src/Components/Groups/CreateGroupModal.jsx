import React, { useState } from "react";
import { useDispatch } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import UserPicker from "./UserPicker.jsx";

function CreateGroupModal() {
  const dispatch = useDispatch();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const close = () => dispatch(closeModal());

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const form = new FormData();
    form.append("name", name);
    form.append("description", description);
    form.append("memberIds", JSON.stringify(selected));
    if (file) form.append("file", file);

    try {
      await api.post(ENDPOINTS.GROUPS.ROOT, form);
      close();
    } catch (requestError) {
      setError(errorMessage(requestError, "Could not create the group."));
      setSaving(false);
    }
  };

  return (
    <Modal title="New group" onClose={close}>
      <form className="modalForm" onSubmit={submit}>
        <label className="formLabel">
          Group name
          <input className="formInput" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} required autoFocus />
        </label>
        <label className="formLabel">
          Description
          <textarea className="formInput" rows={2} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        <label className="formLabel">
          Group picture
          <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files[0] || null)} />
        </label>
        <p className="mutedText">Selected users get an invitation.</p>
        <UserPicker selected={selected} onChange={setSelected} />
        {error && <p className="formError">{error}</p>}
        <button type="submit" className="btn-primary" disabled={saving || !name.trim()}>
          {saving ? "Creating..." : "Create group"}
        </button>
      </form>
    </Modal>
  );
}

export default CreateGroupModal;
