const express = require("express");
const router = express.Router();

const { refreshAccessToken, logout, logoutAll } = require("../Controller/refreshToken.controller");
const { refreshLimiter } = require("../Middleware/RateLimit.middleware");
const verifyJWT = require("../Middleware/Auth.middleware");

router.post("/refresh-token", refreshLimiter, refreshAccessToken);
router.post("/logout", verifyJWT, logout);
router.post("/logout-all", verifyJWT, logoutAll);

module.exports = router;
