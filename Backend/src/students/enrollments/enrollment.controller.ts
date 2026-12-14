
import type { Request, Response } from "express";
import { enrollStudentInCourse } from "./enrollment.service.js";

// Enroll a student in a course.
export const enrollStudentController = async (
    req: Request,
    res: Response
) => {
    try {
        // Get the student ID from the authenticated user.
        const studentId = req.user?.userId;

        // Get the course ID from the URL.
        const courseId = Number(req.params.courseId);

        // Check student authentication.
        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Student authentication is required."
            });
        }

        // Validate course ID.
        if (!Number.isInteger(courseId) || courseId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID."
            });
        }

        // Call the enrollment service.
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
