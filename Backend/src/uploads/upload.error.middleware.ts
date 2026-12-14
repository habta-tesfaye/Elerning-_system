
import type { Request, Response, NextFunction } from "express";
import multer from "multer";

export function uploadErrorMiddleware(
    error: Error,
    _req: Request,
    res: Response,
    next: NextFunction
): void {

    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof multer.MulterError) {

        if (error.code === "LIMIT_FILE_SIZE") {
            res.status(400).json({
                success: false,
                message: "Uploaded file exceeds the maximum size"
            });
            return;
        }

        if (error.code === "LIMIT_FILE_COUNT") {
            res.status(400).json({
                success: false,
                message: "Only one file can be uploaded at a time"
            });
            return;
        }

        res.status(400).json({
            success: false,
            message: error.message
        });
        return;
    }

    res.status(400).json({
        success: false,
        message: error.message || "File upload failed"
    });
}
