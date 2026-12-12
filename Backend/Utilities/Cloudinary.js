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
    try {
        return await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto",
            folder: "chat-app",
            ...options,
        });
    } catch (error) {
        console.error("Cloudinary upload failed:", error.message);
        return null;
    } finally {
        await fs.promises.unlink(localFilePath).catch(() => {});
    }
};

module.exports = { uploadOnCloudinary, isCloudinaryConfigured };
