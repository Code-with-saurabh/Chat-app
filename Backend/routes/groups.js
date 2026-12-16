const express = require("express");
const router = express.Router();

const group = require("../Controller/group.controller");
const { avatarUpload } = require("../Middleware/MediaUpload.middleware");
const { uploadLimiter } = require("../Middleware/RateLimit.middleware");
const verifyFileSignature = require("../Middleware/FileSignature.middleware");
const verifyJWT = require("../Middleware/Auth.middleware");

const image = [avatarUpload.single("file"), verifyFileSignature];

router.use(verifyJWT);

router.get("/", group.getGroups);
router.post("/", uploadLimiter, image, group.createGroup);
router.get("/invitations", group.getInvitations);
router.post("/invitations/:invitationId", group.respondInvitation);
router.delete("/invitations/:invitationId", group.cancelInvitation);
router.get("/join/:code", group.previewByCode);
router.post("/join/:code", group.joinByCode);
router.patch("/:groupId", uploadLimiter, image, group.updateGroup);
router.delete("/:groupId", group.deleteGroup);
router.put("/:groupId/permissions", group.updatePermissions);
router.post("/:groupId/invitations", group.inviteMembers);
router.post("/:groupId/invite-link", group.resetInviteLink);
router.post("/:groupId/leave", group.leaveGroup);
router.delete("/:groupId/members/:userId", group.removeMember);
router.put("/:groupId/admins/:userId", group.setAdmin);
router.post("/:groupId/requests/:userId", group.respondJoinRequest);

module.exports = router;
