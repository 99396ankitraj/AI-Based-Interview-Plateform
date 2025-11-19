const express = require("express");
const {registerUser , loginUser , getUserProfile, getAllUsers} = require("../controllers/authController");
const {protect} = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post("/register",registerUser);
router.post("/login",loginUser);
router.get("/profile", protect ,getUserProfile);
router.get("/users", getAllUsers);

router.post("/upload-image", (req, res, next) => {
  console.log("[UPLOAD] Received upload-image request");
  upload.single("image")(req, res, function (err) {
    if (err) {
      console.log("[UPLOAD] Multer error:", err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File too large. Max 5MB allowed.' });
      }
      return res.status(400).json({ message: err.message || 'Image upload error.' });
    }
    if (!req.file) {
      console.log("[UPLOAD] No file uploaded");
      return res.status(400).json({ message: "No file uploaded" });
    }
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    console.log("[UPLOAD] Image uploaded successfully, sending response:", imageUrl);
    res.status(200).json({ imageUrl });
  });
});

module.exports = router;
