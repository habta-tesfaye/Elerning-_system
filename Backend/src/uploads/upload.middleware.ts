
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { Transform } from "node:stream";
import pool from "../config/database.js";
import type { Request, Response, NextFunction } from "express";

// 1. Create uploads directory
const uploadDirectory = path.resolve("uploads");

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// 2. Read settings from MySQL
async function getUploadSetting(
    key: string,
    defaultValue: string
): Promise<string> {
    const [rows] = await pool.execute(
        `SELECT setting_value
         FROM system_settings
         WHERE setting_key = ?
         LIMIT 1`,
        [key]
    );

    const settings = rows as { setting_value: string }[];

    return settings[0]?.setting_value ?? defaultValue;
}

// 3. Read and validate settings
async function getUploadLimits() {
    const enabled = await getUploadSetting(
        "file_uploads_enabled",
        "true"
    );

    if (enabled.toLowerCase() !== "true") {
        throw new Error("File uploads are currently disabled");
    }

    const maxUpload = Number(
        await getUploadSetting("upload_max_size_mb", "100")
    );

    const maxImage = Number(
        await getUploadSetting("max_image_size_mb", "10")
    );

    const maxDocument = Number(
        await getUploadSetting("max_document_size_mb", "25")
    );

    if (
        !Number.isFinite(maxUpload) ||
        !Number.isFinite(maxImage) ||
        !Number.isFinite(maxDocument) ||
        maxUpload <= 0 ||
        maxImage <= 0 ||
        maxDocument <= 0 ||
        maxUpload > 500 ||
maxImage > maxUpload ||
maxDocument > maxUpload
    ) {
        throw new Error("Invalid upload size settings");
    }

    return {
        maxUpload,
        maxImage,
        maxDocument
    };
}

// 4. Configure disk storage
const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
        callback(null, uploadDirectory);
    },

    filename: (_req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const safeName =
            `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;

        callback(null, safeName);
    }
});

// 5. Allowed MIME types
const allowedMimeTypes: Record<string, string[]> = {
    jpg: ["image/jpeg"],
    jpeg: ["image/jpeg"],
    png: ["image/png"],
    gif: ["image/gif"],
    webp: ["image/webp"],
    pdf: ["application/pdf"],
    doc: ["application/msword"],
    docx: [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ]
};

const imageExtensions = [
    "jpg",
    "jpeg",
    "png",
    "gif",
    "webp"
];

// 6. Validate extension and MIME type
async function fileFilter(
    _req: Express.Request,
    file: Express.Multer.File,
    callback: multer.FileFilterCallback
) {
    try {
        const allowedTypes = await getUploadSetting(
            "allowed_file_types",
            "jpg,jpeg,png,pdf,doc,docx"
        );

        const extensions = allowedTypes
            .split(",")
            .map(type => type.trim().toLowerCase().replace(/^\./, ""))
            .filter(Boolean);

        const extension = path.extname(file.originalname)
            .slice(1)
            .toLowerCase();

        if (!extensions.includes(extension)) {
            callback(new Error("This file extension is not allowed"));
            return;
        }

        if (!allowedMimeTypes[extension]?.includes(file.mimetype)) {
            callback(new Error("File extension and file type do not match"));
            return;
        }

        callback(null, true);

    } catch (error) {
        callback(
            error instanceof Error
                ? error
                : new Error("Unable to validate uploaded file")
        );
    }
}

// 7. Create upload middleware
function createUploadMiddleware() {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const limits = await getUploadLimits();

            const uploadMiddleware = multer({
                storage,
                fileFilter,
                limits: {
                    fileSize: 100 * 1024 * 1024,
                    files: 1
                }
            }).single("file");

            uploadMiddleware(req, res, async (error) => {
                if (error) {
                    next(error);
                    return;
                }

                if (!req.file) {
                    next();
                    return;
                }

                try {
                    const extension = path.extname(
                        req.file.originalname
                    ).slice(1).toLowerCase();

                    const isImage = imageExtensions.includes(extension);

                    const allowedSize = Math.min(
                        limits.maxUpload,
                        isImage
                            ? limits.maxImage
                            : limits.maxDocument
                    );

                    if (req.file.size > allowedSize * 1024 * 1024) {
                        fs.unlinkSync(req.file.path);

                        res.status(400).json({
                            success: false,
                            message: `File exceeds the allowed size of ${allowedSize} MB`
                        });
                        return;
                    }

                    next();

                } catch (validationError) {
                    if (req.file?.path && fs.existsSync(req.file.path)) {
                        fs.unlinkSync(req.file.path);
                    }

                    next(validationError);
                }
            });

        } catch (error) {
            next(error);
        }
    };
}

// 8. Export upload middleware
export const upload = {
    single: (_fieldName: string) => createUploadMiddleware()
};

// 9. Validate upload size
export async function validateUploadSize(
    file: Express.Multer.File
): Promise<void> {
    const limits = await getUploadLimits();

    const extension = path.extname(file.originalname)
        .slice(1).toLowerCase();

    const isImage = imageExtensions.includes(extension);

    const allowedSize = Math.min(
        limits.maxUpload,
        isImage ? limits.maxImage : limits.maxDocument
    );

    if (file.size > allowedSize * 1024 * 1024) {
        throw new Error(
            `File exceeds the allowed size of ${allowedSize} MB`
        );
    }
}
