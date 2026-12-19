const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const { corsOptions } = require("./config/origins");
const { MEDIA_DIR } = require("./Middleware/MediaUpload.middleware");
const { securityHeaders, sanitizeInput } = require("./Middleware/Security.middleware");
const { apiLimiter } = require("./Middleware/RateLimit.middleware");
const errorMiddleware = require("./Middleware/Error.middleware");

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(securityHeaders);
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(sanitizeInput);

app.use("/uploads/media", express.static(MEDIA_DIR));
app.use("/uploads/files", require("./storage/routes/files.routes"));

app.get("/", (req, res) => {
    res.send("Hello from the server!");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    });
});

app.use("/api", apiLimiter);
app.use("/api", require("./routes/refreshToken.routes"));
app.use("/api/users", require("./routes/users"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/groups", require("./routes/groups"));
app.use("/api/chats", require("./routes/chats"));

app.use(errorMiddleware);

module.exports = { app };
