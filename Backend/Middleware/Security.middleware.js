const config = require("../config/env");

const securityHeaders = (req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

    if (config.env === "production") {
        res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }

    if (!req.path.startsWith("/uploads/")) {
        res.setHeader("X-Frame-Options", "DENY");
        res.setHeader("Cache-Control", "no-store");
    }

    next();
};

const stripOperators = (value) => {
    if (!value || typeof value !== "object") return;

    Object.keys(value).forEach((key) => {
        if (key.startsWith("$") || key.includes(".")) {
            delete value[key];
            return;
        }
        stripOperators(value[key]);
    });
};

const sanitizeInput = (req, res, next) => {
    stripOperators(req.body);
    stripOperators(req.query);
    next();
};

module.exports = { securityHeaders, sanitizeInput };
