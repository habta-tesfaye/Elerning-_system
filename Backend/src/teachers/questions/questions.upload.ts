
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import fs from "node:fs";

const uploadDirectory = path.resolve(
    process.cwd(),
    "uploads",
    "questions"
);

// Create upload directory if it does not exist
fs.mkdirSync(uploadDirectory, { recursive: true });

// Allowed file types
const allowedMimeTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp"
];

// Store uploaded files
const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
        callback(null, uploadDirectory);
    },

    filename: (_req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();

        callback(
            null,
            `${randomUUID()}${extension}`
        );
    }
});

// Validate uploaded files
function fileFilter(
    _req: Express.Request,
    file: Express.Multer.File,
    callback: multer.FileFilterCallback
) {
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(
            new Error("Only PDF, JPG, PNG and WEBP files are allowed")
        );
    }

    callback(null, true);
}

// Configure Multer
const questionUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    }
});

export default questionUpload;
