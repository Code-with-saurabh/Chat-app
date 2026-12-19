const fs = require("fs");
const path = require("path");
const ApiError = require("./ApiError");
const { MEDIA_DIR } = require("../Middleware/MediaUpload.middleware");
const { uploadOnCloudinary, removeFromCloudinary, isCloudinaryConfigured } = require("./Cloudinary");
const { isStorageConfigured, storageConfig } = require("../storage/config/storageClient");
const { persistUpload } = require("../storage/middleware/storageUpload");
const { deleteFile } = require("../storage/services/storageService");
const { classifyReference } = require("../storage/utils/storageHelpers");

const LOCAL_PREFIX = "/uploads/media/";

const removeFile = (filePath) => fs.promises.unlink(filePath).catch(() => {});

// Hybrid chain: primary object storage (DBByte / S3) -> Cloudinary -> local disk.
// Each provider only gets the local temp file, which survives a failed attempt
// so the next provider can read it. The temp file is removed by whichever
// provider ends up holding the copy that was actually stored.
const storeFile = async (file, cloudinaryOptions) => {
    if (!file?.path) throw new ApiError(400, "File is required");

    let primaryFailed = false;
    let fallbackFailed = false;

    if (isStorageConfigured()) {
        try {
            return await persistUpload(file, cloudinaryOptions);
        } catch (error) {
            primaryFailed = true;
            console.warn(`[storage] primary upload failed, trying Cloudinary: ${error.message}`);
        }
    }

    if (isCloudinaryConfigured()) {
        const uploaded = await uploadOnCloudinary(file.path, cloudinaryOptions);
        if (uploaded?.secure_url) return uploaded.secure_url;
        fallbackFailed = true;
    }

    if (primaryFailed || fallbackFailed) {
        console.warn(`[storage] no remote provider accepted "${file.filename}", keeping it on local disk`);
    }

    if (fs.existsSync(file.path)) return `${LOCAL_PREFIX}${file.filename}`;

    await removeFile(file.path);
    throw new ApiError(502, "File upload failed");
};

const removeStoredFile = async (url) => {
    const reference = classifyReference(url, {
        filesPrefix: storageConfig.filesPrefix,
        publicBase: storageConfig.publicBase,
    });
    if (!reference) return;

    if (reference.type === "local") {
        await removeFile(path.join(MEDIA_DIR, path.basename(reference.key)));
        return;
    }

    if (reference.type === "external") {
        // Cloudinary reference written by the fallback chain (or by older data).
        await removeFromCloudinary(url);
        return;
    }

    try {
        await deleteFile(reference.key);
    } catch (error) {
        // The reference is already gone from MongoDB, so only log: the object
        // still exists remotely and must not disappear from the audit trail.
        console.error("[storage] delete failed:", error.message);
    }
};

module.exports = { storeFile, removeFile, removeStoredFile };
