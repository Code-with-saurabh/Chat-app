const express = require("express");
const router = express.Router();

const { register, login } = require("../Controller/auth.controller");
const { getMe, searchUsers, getAllUsers, updateProfile, blockUser, unblockUser } = require("../Controller/user.controller");
const { avatarUpload } = require("../Middleware/MediaUpload.middleware");
const { authLimiter, searchLimiter } = require("../Middleware/RateLimit.middleware");
const verifyFileSignature = require("../Middleware/FileSignature.middleware");
const verifyJWT = require("../Middleware/Auth.middleware");

router.post("/register", authLimiter, avatarUpload.single("file"), verifyFileSignature, register);
router.post("/login", authLimiter, login);
router.get("/me", verifyJWT, getMe);
router.get("/search", verifyJWT, searchLimiter, searchUsers);
router.get("/allUsers", verifyJWT, getAllUsers);
router.post("/:userId/block", verifyJWT, blockUser);
router.delete("/:userId/block", verifyJWT, unblockUser);
router.post("/update-profile", verifyJWT, avatarUpload.single("file"), verifyFileSignature, updateProfile);

module.exports = router;
