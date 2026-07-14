const express = require("express");
const { registerUser, loginUser, getMyProfile } = require("../controllers/userController");
const { requireUser } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", requireUser, getMyProfile);

module.exports = router;
