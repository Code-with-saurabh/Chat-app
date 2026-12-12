const config = require("./env");

const allowedOrigins = [
    "http://localhost:5173",
    ...config.frontendUrl
        .split(",")
        .map((url) => url.trim().replace(/\/$/, ""))
        .filter(Boolean),
];

const corsOptions = {
    origin: (origin, callback) => {
        callback(null, !origin || allowedOrigins.includes(origin));
    },
    credentials: true,
};

module.exports = { allowedOrigins, corsOptions };
