const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { upload } = require("../middleware/imageUpload");
const { uploadMedia, getMedia, deleteMedia } = require("../controllers/mediaController");

const router = express.Router();

router.use(adminVerify);
router.get("/", getMedia);
router.post("/upload", upload.array("files", 10), uploadMedia);
router.delete("/:id", deleteMedia);

module.exports = router;
