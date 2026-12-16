
import type { Request, Response } from "express";

import {
    enrollStudentInCourse,
    unenrollStudentFromCourse
} from "./enrollment.service.js";

// Enroll a student in a course.
export const enrollStudentController = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user?.userId;
        const courseId = Number(req.params.courseId);

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Student authentication is required."
            });
        }

        if (!Number.isInteger(courseId) || courseId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID."
            });
        }

        const result = await enrollStudentInCourse(
            studentId,
            courseId
        );

        return res.status(201).json({
            success: true,
            message: result.message
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Something went wrong during enrollment.";

        const statusCode =
            message === "Course not found." ? 404 :
            message === "Student enrollment is currently disabled." ? 403 :
            message === "You are already enrolled in this course." ? 409 :
            message === "This course is not available for enrollment." ? 400 :
            500;

        return res.status(statusCode).json({
            success: false,
            message
        });
    }
};

// Unenroll a student from a course.
export const unenrollStudentController = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user?.userId;
        const courseId = Number(req.params.courseId);

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Student authentication is required."
            });
        }

        if (!Number.isInteger(courseId) || courseId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID."
            });
        }

        const result = await unenrollStudentFromCourse(
            studentId,
            courseId
        );

        return res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Something went wrong during unenrollment.";

        const statusCode =
            message === "You are not enrolled in this course." ? 404 :
            message === "You have already unenrolled from this course." ? 409 :
            message === "You cannot unenroll from a completed course." ? 400 :
            500;

        return res.status(statusCode).json({
            success: false,
            message
        });
    }
};
