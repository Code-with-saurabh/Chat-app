const cloudinary = require("cloudinary").v2;
const fs = require("fs");
const config = require("../config/env");

cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
});

const isCloudinaryConfigured = () => {
    const { cloudName, apiKey, apiSecret } = config.cloudinary;
    return Boolean(cloudName && apiKey && apiSecret);
};

const uploadOnCloudinary = async (localFilePath, options = {}) => {
    if (!localFilePath) return null;

    try {
        const result = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto",
            folder: "chat-app",
            ...options,
        });
        // Local copy is only removed once the remote copy exists, so a failed
        // call leaves the file in place for the next provider or for local use.
        await fs.promises.unlink(localFilePath).catch(() => { });
        return result;
    } catch (error) {
        console.error("Cloudinary upload failed:", error.message);
        return null;
    }
};

// Matches https://res.cloudinary.com/<cloud>/<image|video|raw>/upload/v<ver>/<public_id>.<ext>
const cloudinaryReference = (url) => {
    const match = String(url || "").match(
        /\/(image|video|raw)\/upload\/(?:v\d+\/)?([^/?#]+)(?:\.[a-z0-9]+)?(?:[?#].*)?$/i
    );
    if (!match) return null;
    return { resourceType: match[1].toLowerCase(), publicId: match[2] };
};

const removeFromCloudinary = async (url) => {
    if (!isCloudinaryConfigured()) return false;

    const reference = cloudinaryReference(url);
    if (!reference) return false;

    try {
        const result = await cloudinary.uploader.destroy(reference.publicId, {
            resource_type: reference.resourceType,
        });
        return result?.result === "ok" || result?.result === "not found";
    } catch (error) {
        console.error("Cloudinary delete failed:", error.message);
        return false;
    }
};

module.exports = { uploadOnCloudinary, removeFromCloudinary, isCloudinaryConfigured };
