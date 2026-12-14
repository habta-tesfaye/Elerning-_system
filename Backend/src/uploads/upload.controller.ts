
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileTypeFromFile } from "file-type";
import { validateUploadSize } from "./upload.middleware.js";

// Expected file types
const allowedMimeTypes: Record<string, string[]> = {
    ".jpg": ["image/jpeg"],
    ".jpeg": ["image/jpeg"],
    ".png": ["image/png"],
    ".gif": ["image/gif"],
    ".webp": ["image/webp"],
    ".pdf": ["application/pdf"],
    ".doc": ["application/msword"],
    ".docx": [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ]
};

export async function uploadFileController(
    req: Request,
    res: Response
): Promise<void> {
    try {
        if (!req.file) {
            res.status(400).json({
                success: false,
                message: "Please select a file to upload"
            });
            return;
        }

        // 1. Check configured file size
        await validateUploadSize(req.file);

        // 2. Get the actual file type from its contents
        const detectedType = await fileTypeFromFile(req.file.path);

        if (!detectedType) {
            throw new Error("Unable to identify the actual file type");
        }

        // 3. Compare extension with detected file type
        const extension = path.extname(
            req.file.originalname
        ).toLowerCase();

        const expectedTypes = allowedMimeTypes[extension];

        if (
            !expectedTypes ||
            !expectedTypes.includes(detectedType.mime)
        ) {
            throw new Error(
                "File content does not match its extension"
            );
        }

        // 4. Compare detected type with uploaded MIME type
        if (detectedType.mime !== req.file.mimetype) {
            throw new Error("Uploaded file type is invalid");
        }

        // 5. Return successful response
        res.status(201).json({
            success: true,
            message: "File uploaded successfully",
            data: {
                originalName: req.file.originalname,
                fileName: req.file.filename,
                fileSize: req.file.size,
                fileType: extension,
                detectedMimeType: detectedType.mime
            }
        });

    } catch (error) {
        // Delete invalid uploaded files
        if (req.file?.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "File upload failed"
        });
    }
}
