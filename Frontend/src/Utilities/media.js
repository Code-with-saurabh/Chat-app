import { SOCKET_URL } from "../constants/api.js";
import { ACCEPTED_MEDIA, MAX_MEDIA_BYTES } from "../constants/limits.js";

const PREVIEWS = {
  image: "📷 Photo",
  video: "🎥 Video",
  audio: "🎵 Audio",
  file: "📄 Document",
};

export const mediaUrl = (media) => (media?.startsWith("/") ? `${SOCKET_URL}${media}` : media);

export const previewText = (message) => {
  if (!message) return "";
  const label = PREVIEWS[message.messageType];
  if (!label) return message.text || "";
  return message.text ? `${label.slice(0, 2)} ${message.text}` : label;
};

export const fileKind = (mimetype) => {
  if (mimetype === "application/pdf") return "file";
  return mimetype.split("/")[0];
};

export const validateFile = (file) => {
  if (!ACCEPTED_MEDIA.includes(file.type)) return `${file.name}: this file type is not supported.`;
  if (file.size > MAX_MEDIA_BYTES) return `${file.name}: file must be 25 MB or smaller.`;
  return "";
};

export const formatSize = (bytes) =>
  bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export const downloadFile = async (url, name) => {
  try {
    const blob = await (await fetch(url)).blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    URL.revokeObjectURL(link.href);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
};
