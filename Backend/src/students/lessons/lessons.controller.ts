
import type { Request, Response } from "express";

import {
    issueCertificateIfEligible
} from "../certificates/certificates.service.js";

import {
    getStudentCourseProgress,
    getStudentLessons,
    getStudentLessonsByCourse,
    getStudentLessonById,
    completeStudentLesson,
    getStudentCompletedLessons
} from "./lessons.service.js";

// GET all lessons from enrolled courses.
export const getStudentLessonsData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const lessons = await getStudentLessons(studentId);

        return res.status(200).json({
            success: true,
            message: "Student lessons loaded successfully",
            totalLessons: lessons.length,
            data: lessons
        });
    } catch (error) {
        console.error("Get student lessons error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load student lessons"
        });
    }
};

// GET lessons from one enrolled course.
export const getStudentCourseLessons = async (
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

        const lessons = await getStudentLessonsByCourse(
            studentId,
            courseId
        );

        return res.status(200).json({
            success: true,
            message: "Course lessons loaded successfully",
            totalLessons: lessons.length,
            data: lessons
        });
    } catch (error) {
        console.error("Get course lessons error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load course lessons"
        });
    }
};

// GET one lesson with its full content.
export const getStudentLessonDetails = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const lessonId = Number(req.params.lessonId);

        if (!Number.isInteger(lessonId) || lessonId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid lesson ID"
            });
        }

        const lesson = await getStudentLessonById(
            studentId,
            lessonId
        );

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Lesson not found or you are not enrolled in this course"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Lesson details loaded successfully",
            data: lesson
        });
    } catch (error) {
        console.error("Get student lesson details error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load lesson details"
        });
    }
};

// POST: Mark a lesson as completed and check certificate eligibility.
export const completeStudentLessonController = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const lessonId = Number(req.params.lessonId);

        if (!Number.isInteger(lessonId) || lessonId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid lesson ID"
            });
        }

        // Find the lesson and its course.
        const lesson = await getStudentLessonById(
            studentId,
            lessonId
        );

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Lesson not found or you are not enrolled in this course"
            });
        }

        const courseId = Number(lesson.course_id);

        // Mark the lesson as completed.
        const result = await completeStudentLesson(
            studentId,
            lessonId
        );

        // Calculate course progress.
        const progress = await getStudentCourseProgress(
            studentId,
            courseId
        );

        // Check whether the student qualifies for a certificate.
        const certificate = await issueCertificateIfEligible(
            studentId,
            courseId
        );

        return res.status(200).json({
            success: true,
            message: result.message,
            progress,
            certificateIssued: certificate !== null,
            certificate
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Failed to complete lesson";

        console.error("Complete student lesson error:", error);

        return res.status(
            message.startsWith("Lesson not found") ? 404 : 500
        ).json({
            success: false,
            message
        });
    }
};

// GET course completion progress.
export const getStudentCourseProgressController = async (
    req: Request,
    res: Response
) => {
    try {
        const courseId = Number(req.params.courseId);

        if (!Number.isInteger(courseId) || courseId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID."
            });
        }

        const data = await getStudentCourseProgress(
            req.user!.userId,
            courseId
        );

        return res.status(200).json({
            success: true,
            message: "Course progress loaded successfully.",
            data
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load course progress."
        });
    }
};

// GET completed lessons for one course.
export const getStudentCompletedLessonsController = async (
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

        const lessons = await getStudentCompletedLessons(
            studentId,
            courseId
        );

        return res.status(200).json({
            success: true,
            message: "Completed lessons loaded successfully",
            totalCompleted: lessons.length,
            data: lessons
        });
    } catch (error) {
        console.error("Get completed lessons error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load completed lessons"
        });
    }
};
