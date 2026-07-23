const express = require("express");
const { listUsers, createUser, updateUser, deleteUser } = require("../controllers/adminUserController");
const adminVerify = require("../middleware/adminVerify");
const { requireSuperAdmin } = require("../middleware/adminVerify");

const router = express.Router();

// Every route here manages admin-panel accounts — super admin only.
router.use(adminVerify, requireSuperAdmin);

router.get("/", listUsers);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;