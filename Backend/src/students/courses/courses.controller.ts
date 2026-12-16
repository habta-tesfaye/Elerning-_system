
import type { Request, Response } from "express";

import {
    getStudentCourses,
    getStudentCourseById,
    getAvailableCourses
} from "./courses.service.js";

// GET all courses belonging to the logged-in student.
export const getStudentCoursesData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;

        const courses = await getStudentCourses(studentId);

        return res.status(200).json({
            success: true,
            message: "Student courses loaded successfully",
            totalCourses: courses.length,
            data: courses
        });
    } catch (error) {
        console.error("Get student courses error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load student courses"
        });
    }
};

// GET all published courses available for enrollment.
export const getAvailableCoursesData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;

        const courses = await getAvailableCourses(studentId);

        return res.status(200).json({
            success: true,
            message: "Available courses loaded successfully",
            totalCourses: courses.length,
            data: courses
        });
    } catch (error) {
        console.error("Get available courses error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load available courses"
        });
    }
};

// GET details of one enrolled course.
export const getStudentCourseDetails = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const courseId = Number(req.params.courseId);

        if (!Number.isInteger(courseId) || courseId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID"
            });
        }

        const course = await getStudentCourseById(
            studentId,
            courseId
        );

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found or you are not enrolled in this course"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Course details loaded successfully",
            data: course
        });
    } catch (error) {
        console.error("Get student course details error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load course details"
        });
    }
};
