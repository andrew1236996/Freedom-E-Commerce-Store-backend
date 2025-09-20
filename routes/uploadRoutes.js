const path = require("path");
const express = require("express");
const multer = require("multer");
const fs = require('fs');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../uploads"); // Adjust relative path as needed
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const extname = path.extname(file.originalname);
        cb(null, `${file.fieldname}-${Date.now()}${extname}`);
    }
});

const fileFilter = (req, file, cb) => {
    const filetypes = /\.(jpe?g|png|webp)$/i;
    const mimeTypes = /image\/jpe?g|image\/png|image\/webp/;
    
    const extname = path.extname(file.originalname).toLowerCase();
    const mimeType = file.mimetype;
    
    if (filetypes.test(extname) && mimeTypes.test(mimeType)) {
        cb(null, true);
    } else {
        cb(new Error("Images only"), false);
    }
};

const uploads = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

const uploadSingleImage = uploads.single('image');

router.post("/", (req, res) => {
    uploadSingleImage(req, res, (err) => {
        if (err) {
            res.status(400).send({ message: err.message });
        } else if (req.file) {
            res.status(200).send({
                message: "Successfully uploaded image",
                image: `/uploads/${req.file.filename}` // More predictable path
            });
        } else {
            res.status(400).send({ message: "No image found" });
        }
    });
});

module.exports = router;