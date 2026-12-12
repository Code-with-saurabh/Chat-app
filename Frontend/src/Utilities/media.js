import { SOCKET_URL } from "../constants/api.js";

export const MAX_MEDIA_BYTES = 25 * 1024 * 1024;

const PREVIEWS = {
  image: "📷 Photo",
  video: "🎥 Video",
  audio: "🎵 Audio",
  file: "📄 Document",
};

// Locally stored files come back as a path on the API server; Cloudinary gives a full URL.
export const mediaUrl = (media) =>
  media?.startsWith("/") ? `${SOCKET_URL}${media}` : media;

export const previewText = (message) =>
  message?.text || PREVIEWS[message?.messageType] || "";
