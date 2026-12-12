const fs = require("fs");
const ApiError = require("../Utilities/ApiError");
const asyncHandler = require("../Utilities/AsyncHandler");
const { removeFile } = require("../Utilities/storage");

const HEADER_BYTES = 12;

const hasBytes = (header, bytes, offset = 0) =>
    bytes.every((byte, index) => header[offset + index] === byte);

const hasText = (header, text, offset = 0) =>
    header.toString("latin1", offset, offset + text.length) === text;

const isMp4Family = (header) => ["ftyp", "moov", "mdat", "wide", "free"].some((box) => hasText(header, box, 4));

const isMpegFrame = (header) => header[0] === 0xff && (header[1] & 0xe0) === 0xe0;

const isWebm = (header) => hasBytes(header, [0x1a, 0x45, 0xdf, 0xa3]);

const isWav = (header) => hasText(header, "RIFF") && hasText(header, "WAVE", 8);

const SIGNATURES = {
    "image/jpeg": (header) => hasBytes(header, [0xff, 0xd8, 0xff]),
    "image/png": (header) => hasBytes(header, [0x89, 0x50, 0x4e, 0x47]),
    "image/gif": (header) => hasText(header, "GIF8"),
    "image/webp": (header) => hasText(header, "RIFF") && hasText(header, "WEBP", 8),
    "video/mp4": isMp4Family,
    "video/quicktime": isMp4Family,
    "video/webm": isWebm,
    "audio/webm": isWebm,
    "audio/mp4": isMp4Family,
    "audio/x-m4a": isMp4Family,
    "audio/mpeg": (header) => hasText(header, "ID3") || isMpegFrame(header),
    "audio/aac": (header) => hasText(header, "ID3") || isMpegFrame(header),
    "audio/wav": isWav,
    "audio/x-wav": isWav,
    "audio/ogg": (header) => hasText(header, "OggS"),
    "application/pdf": (header) => hasText(header, "%PDF"),
};

const readHeader = async (filePath) => {
    const handle = await fs.promises.open(filePath, "r");
    try {
        const header = Buffer.alloc(HEADER_BYTES);
        await handle.read(header, 0, HEADER_BYTES, 0);
        return header;
    } finally {
        await handle.close();
    }
};

const verifyFileSignature = asyncHandler(async (req, res, next) => {
    if (!req.file) return next();

    const header = await readHeader(req.file.path);

    if (!SIGNATURES[req.file.mimetype]?.(header)) {
        await removeFile(req.file.path);
        throw new ApiError(400, "File content does not match its type");
    }

    next();
});

module.exports = verifyFileSignature;
