const rateLimit = require("express-rate-limit");

const createLimiter = (windowMs, max, message) =>
    rateLimit({
        windowMs,
        max,
        message: { success: false, message },
        standardHeaders: true,
        legacyHeaders: false,
    });

module.exports = {
    apiLimiter: createLimiter(60 * 1000, 300, "Too many requests, please slow down"),
    authLimiter: createLimiter(15 * 60 * 1000, 20, "Too many attempts, please try again after 15 minutes"),
    refreshLimiter: createLimiter(15 * 60 * 1000, 40, "Too many refresh attempts, please try again later"),
    searchLimiter: createLimiter(60 * 1000, 60, "Too many search requests, please slow down"),
    uploadLimiter: createLimiter(60 * 1000, 30, "Too many uploads, please slow down"),
};
