import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import api, { errorMessage } from "../../Utilities/axios.js";
import { ENDPOINTS } from "../../constants/api.js";
import { closeModal } from "../../store/uiSlice.js";
import Modal from "../common/Modal.jsx";
import { CameraIcon } from "../common/Icons.jsx";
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

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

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
    <Modal
      title="New group"
      onClose={close}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={close}>Cancel</button>
          <button type="submit" form="createGroupForm" className="btn-primary" disabled={saving || !name.trim()}>
            {saving ? "Creating..." : "Create group"}
          </button>
        </>
      }
    >
      <form id="createGroupForm" className="modalForm" onSubmit={submit}>
        <div className="groupHead">
          <label className="groupPhoto" title="Add group picture">
            {preview ? <img src={preview} alt="" /> : <CameraIcon size={26} />}
            <input type="file" accept="image/*" className="srOnly" onChange={(event) => setFile(event.target.files[0] || null)} />
          </label>
          <label className="formLabel grow">
            Group name
            <input className="formInput" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} required autoFocus />
          </label>
        </div>
        <label className="formLabel">
          Description (optional)
          <textarea className="formInput" rows={2} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        <div>
          <h3 className="sectionTitle">Add members ({selected.length})</h3>
          <p className="mutedText">Selected people receive an invitation to join.</p>
        </div>
        <UserPicker selected={selected} onChange={setSelected} />
        {error && <p className="formError">{error}</p>}
      </form>
    </Modal>
  );
}

export default CreateGroupModal;
