const express = require("express");
const { loginAdmin, getMe, registerAdmin, changePassword, logoutAdmin } = require("../controllers/authController");
const adminVerify = require("../middleware/adminVerify");

const router = express.Router();

router.post("/login", loginAdmin);
router.post("/logout", logoutAdmin);
router.get("/me", adminVerify, getMe);
router.post("/register", adminVerify, registerAdmin); // only an existing admin can create another
router.put("/change-password", adminVerify, changePassword);

module.exports = router;
