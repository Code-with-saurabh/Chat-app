require("dotenv").config();

const toNumber = (value, fallback) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const config = {
    env: process.env.NODE_ENV || "development",
    host: process.env.HOST || "0.0.0.0",
    port: process.env.PORT ? toNumber(process.env.PORT, 0) : 0,
    // 0 = keep-alive off. It must be opted IN explicitly, otherwise Docker/Render
    // (which have no .env) would fall back to pinging every 5 minutes.
    keepAliveIntervalMs: toNumber(process.env.KEEP_ALIVE_INTERVAL_MS, 0),
    mongoUri: process.env.MONGO_URI,
    frontendUrl: process.env.FRONTEND_URL || process.env.CLIENT_URL || "",
    jwt: {
        secret: process.env.JWT_SECRET,
        refreshSecret: process.env.JWT_REFRESH_SECRET,
    },
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        apiSecret: process.env.CLOUDINARY_API_SECRET,
    },
};

const required = ["mongoUri", "jwt.secret", "jwt.refreshSecret"];

const missing = required.filter((key) => {
    const value = key.split(".").reduce((obj, part) => (obj ? obj[part] : undefined), config);
    return !value;
});

if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
}

module.exports = config;
