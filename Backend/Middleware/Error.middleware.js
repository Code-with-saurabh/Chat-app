const multer = require("multer");
const ApiError = require("../Utilities/ApiError");

const resolveError = (err) => {
    if (err instanceof ApiError) return [err.statusCode, err.message];
    if (err instanceof multer.MulterError) {
        return [400, err.code === "LIMIT_FILE_SIZE" ? "File is too large" : "Upload failed"];
    }
    if (err.name === "CastError" || err.name === "ValidationError") return [400, "Invalid request"];
    if (err.code === 11000) return [409, "That username or email is already in use"];
    if (err.type === "entity.too.large") return [413, "Request is too large"];
    if (err.type === "entity.parse.failed") return [400, "Invalid request body"];
    return [500, "Internal Server Error"];
};

const errorMiddleware = (err, req, res, next) => {
    const [status, message] = resolveError(err);
    if (status === 500) console.error(err);
    if (res.headersSent) return next(err);
    res.status(status).json({ success: false, message });
};

module.exports = errorMiddleware;
