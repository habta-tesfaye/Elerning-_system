
import type { Request, Response } from "express";

import {
    getCourseGradebook
} from "./gradebook.service.js";

export const getCourseGradebookController = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;
        const courseId = Number(req.params.courseId);

        if (
            !Number.isInteger(courseId) ||
            courseId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID"
            });
        }

        const gradebook = await getCourseGradebook(
            teacherId,
            courseId
        );

        return res.status(200).json({
            success: true,
            message: "Course gradebook loaded successfully",
            data: gradebook
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load course gradebook"
        });
    }
};
