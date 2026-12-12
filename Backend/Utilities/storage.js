const fs = require("fs");
const path = require("path");
const ApiError = require("./ApiError");
const { MEDIA_DIR } = require("../Middleware/MediaUpload.middleware");
const { uploadOnCloudinary, isCloudinaryConfigured } = require("./Cloudinary");

const LOCAL_PREFIX = "/uploads/media/";

const removeFile = (filePath) => fs.promises.unlink(filePath).catch(() => {});

const storeFile = async (file, cloudinaryOptions) => {
    if (!isCloudinaryConfigured()) return `${LOCAL_PREFIX}${file.filename}`;

    const uploaded = await uploadOnCloudinary(file.path, cloudinaryOptions);
    if (!uploaded) throw new ApiError(502, "File upload failed");
    return uploaded.secure_url;
};

const removeStoredFile = async (url) => {
    if (!url || !url.startsWith(LOCAL_PREFIX)) return;
    await removeFile(path.join(MEDIA_DIR, path.basename(url)));
};

module.exports = { storeFile, removeFile, removeStoredFile };
