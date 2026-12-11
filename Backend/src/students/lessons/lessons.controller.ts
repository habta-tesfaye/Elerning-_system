import type { Request, Response } from "express";

import {
    getStudentLessons,
    getStudentLessonsByCourse,
    getStudentLessonById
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