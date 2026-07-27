const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { upload, faviconUpload } = require("../middleware/imageUpload");
const { uploadMedia, uploadFavicon, getMedia, deleteMedia } = require("../controllers/mediaController");

const router = express.Router();

router.use(adminVerify);
router.get("/", getMedia);
router.post("/upload", upload.array("files", 10), uploadMedia);
// Separate favicon endpoint: stores the original .ico untouched instead of
// running it through the WEBP compression pipeline used by /upload above.
router.post("/upload-favicon", faviconUpload.single("favicon"), uploadFavicon);
router.delete("/:id", deleteMedia);

module.exports = router;