const fs = require("fs");
const ApiError = require("../../Utilities/ApiError");
const { uploadFile } = require("../services/storageService");
const { buildObjectKey } = require("../utils/storageHelpers");

const discardUpload = (file) => {
    const filePath = typeof file === "string" ? file : file?.path;
    if (!filePath) return Promise.resolve();
    return fs.promises.unlink(filePath).catch((error) => {
        // Never silent: a local copy left behind after a successful cloud write
        // would silently grow the disk and drift from what MongoDB references.
        console.warn(`[storage] could not delete local copy "${filePath}": ${error.message}`);
    });
};

// Multer keeps the upload on disk first. The local copy is removed ONLY after
// the remote write succeeds, so a failed provider can still hand the same file
// to the next provider in the chain (or keep it as the local copy).
const persistUpload = async (file, options = {}) => {
    if (!file?.path) throw new ApiError(400, "File is required");

    const key = buildObjectKey(file, options);
    const body = await fs.promises.readFile(file.path);
    const stored = await uploadFile(body, key, file.mimetype, options);

    await discardUpload(file);
    return stored.url;
};

module.exports = { persistUpload, discardUpload };
