const express = require("express");
const router = express.Router();

const { register, login } = require("../Controller/auth.controller");
const { getMe, searchUsers, getAllUsers, updateProfile } = require("../Controller/user.controller");
const { avatarUpload } = require("../Middleware/MediaUpload.middleware");
const { authLimiter, searchLimiter } = require("../Middleware/RateLimit.middleware");
const verifyJWT = require("../Middleware/Auth.middleware");

router.post("/register", authLimiter, avatarUpload.single("file"), register);
router.post("/login", authLimiter, login);
router.get("/me", verifyJWT, getMe);
router.get("/search", verifyJWT, searchLimiter, searchUsers);
router.get("/allUsers", verifyJWT, getAllUsers);
router.post("/update-profile", verifyJWT, avatarUpload.single("file"), updateProfile);

module.exports = router;
