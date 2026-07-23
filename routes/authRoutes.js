const express = require("express");
const { loginAdmin, getMe, registerAdmin, changePassword, logoutAdmin } = require("../controllers/authController");
const adminVerify = require("../middleware/adminVerify");
const { requireSuperAdmin } = require("../middleware/adminVerify");

const router = express.Router();

router.post("/login", loginAdmin);
router.post("/logout", logoutAdmin);
router.get("/me", adminVerify, getMe);
router.post("/register", adminVerify, requireSuperAdmin, registerAdmin); // only a super admin can create another admin/superadmin here
router.put("/change-password", adminVerify, changePassword);

module.exports = router;