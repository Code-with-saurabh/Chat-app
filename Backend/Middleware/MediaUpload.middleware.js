const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const ApiError = require("../Utilities/ApiError");

const MEDIA_DIR = path.join(__dirname, "../uploads/media");
fs.mkdirSync(MEDIA_DIR, { recursive: true });

// The saved extension comes from this list, never from the uploaded file name,
// so nobody can get an .html or .js file served from our origin.
const MEDIA_TYPES = {
    "image/jpeg": ["image", ".jpg"],
    "image/png": ["image", ".png"],
    "image/webp": ["image", ".webp"],
    "image/gif": ["image", ".gif"],
    "video/mp4": ["video", ".mp4"],
    "video/webm": ["video", ".webm"],
    "video/quicktime": ["video", ".mov"],
    "audio/mpeg": ["audio", ".mp3"],
    "audio/wav": ["audio", ".wav"],
    "audio/x-wav": ["audio", ".wav"],
    "audio/ogg": ["audio", ".ogg"],
    "audio/webm": ["audio", ".weba"],
    "audio/mp4": ["audio", ".m4a"],
    "audio/x-m4a": ["audio", ".m4a"],
    "audio/aac": ["audio", ".aac"],
    "application/pdf": ["file", ".pdf"],
};

const mediaUpload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, MEDIA_DIR),
        filename: (req, file, cb) =>
            cb(null, `${crypto.randomUUID()}${MEDIA_TYPES[file.mimetype][1]}`),
    }),
    fileFilter: (req, file, cb) => {
        if (Object.hasOwn(MEDIA_TYPES, file.mimetype)) return cb(null, true);
        cb(new ApiError(400, "Only images, videos, audio and PDF files are allowed."));
    },
    limits: { fileSize: 25 * 1024 * 1024 },
});

const getMessageType = (mimetype) => MEDIA_TYPES[mimetype][0];

module.exports = { mediaUpload, getMessageType, MEDIA_DIR };
