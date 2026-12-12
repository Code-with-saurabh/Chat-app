import { useEffect, useRef, useState } from "react";
import { fileKind, validateFile } from "../Utilities/media.js";
import { MAX_FILES_PER_SEND } from "../constants/limits.js";

export const useAttachments = () => {
  const [attachments, setAttachments] = useState([]);
  const [error, setError] = useState("");
  const attachmentsRef = useRef(attachments);

  useEffect(() => {
    attachmentsRef.current = attachments;
  }, [attachments]);

  useEffect(
    () => () => attachmentsRef.current.forEach((item) => URL.revokeObjectURL(item.url)),
    []
  );

  const addFiles = (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const problem = files.map(validateFile).find(Boolean) || "";
    const room = MAX_FILES_PER_SEND - attachments.length;
    const accepted = files
      .filter((file) => !validateFile(file))
      .slice(0, room)
      .map((file) => ({
        id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
        file,
        kind: fileKind(file.type),
        url: URL.createObjectURL(file),
        caption: "",
      }));

    setError(problem);
    setAttachments((current) => [...current, ...accepted]);
  };

  const removeAttachment = (id) => {
    const target = attachments.find((item) => item.id === id);
    if (target) URL.revokeObjectURL(target.url);
    setAttachments((current) => current.filter((item) => item.id !== id));
  };

  const setCaption = (id, caption) => {
    setAttachments((current) => current.map((item) => (item.id === id ? { ...item, caption } : item)));
  };

  const clearAttachments = () => {
    attachments.forEach((item) => URL.revokeObjectURL(item.url));
    setAttachments([]);
    setError("");
  };

  return { attachments, error, setError, addFiles, removeAttachment, setCaption, clearAttachments };
};
