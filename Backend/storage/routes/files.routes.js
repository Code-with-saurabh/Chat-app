const express = require("express");
const asyncHandler = require("../../Utilities/AsyncHandler");
const ApiError = require("../../Utilities/ApiError");
const { getFile } = require("../services/storageService");
const { isManagedKey } = require("../utils/storageHelpers");

const router = express.Router();

// Public by design: <img>, <video>, <audio> and <iframe> cannot send an
// Authorization header, exactly like the existing "/uploads/media" static mount.
// Keys are server generated UUIDs, so they are not guessable.
const sendStoredFile = asyncHandler(async (req, res) => {
    const key = req.path.replace(/^\/+/, "");
    if (!isManagedKey(key)) throw new ApiError(404, "File not found");

    const file = await getFile(key, req.headers.range);
    if (!file) throw new ApiError(404, "File not found");

    res.status(file.contentRange ? 206 : 200);
    res.set({
        "Content-Type": file.contentType,
        "Accept-Ranges": "bytes",
        "Cache-Control": file.cacheControl,
    });
    if (file.etag) res.set("ETag", file.etag);
    if (file.contentLength !== null) res.set("Content-Length", String(file.contentLength));
    if (file.contentRange) res.set("Content-Range", file.contentRange);

    // The browser may abort mid-stream while scrubbing a video.
    res.on("close", () => file.stream.destroy?.());
    file.stream.on("error", () => res.destroy());
    file.stream.pipe(res);
});

router.get("*", sendStoredFile);

module.exports = router;
