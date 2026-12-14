
import type { Request, Response } from "express";

import {
    getTeacherLessons,
    getTeacherLessonsByCourse,
    getTeacherLessonById,
    createTeacherLesson,
    updateTeacherLesson,
    deleteTeacherLesson
} from "./lessons.service.js";

// Validate a positive integer ID.
const isValidId = (id: number) => {
    return Number.isInteger(id) && id > 0;
};

// GET all lessons belonging to the logged-in teacher.
export const getTeacherLessonsController = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;

        const lessons = await getTeacherLessons(teacherId);

        return res.status(200).json({
            success: true,
            message: "Teacher lessons loaded successfully.",
            totalLessons: lessons.length,
            data: lessons
        });
    } catch (error) {
        console.error("Get teacher lessons error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load teacher lessons."
        });
    }
};

// GET lessons belonging to one teacher's course.
export const getTeacherLessonsByCourseController = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;
        const courseId = Number(req.params.courseId);

        if (!isValidId(courseId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID."
            });
        }

        const lessons = await getTeacherLessonsByCourse(
            teacherId,
            courseId
        );

        return res.status(200).json({
            success: true,
            message: "Course lessons loaded successfully.",
            totalLessons: lessons.length,
            data: lessons
        });
    } catch (error) {
        console.error("Get teacher course lessons error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load course lessons."
        });
    }
};

// GET one lesson by ID.
export const getTeacherLessonDetailsController = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;
        const lessonId = Number(req.params.lessonId);

        if (!isValidId(lessonId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lesson ID."
            });
        }

        const lesson = await getTeacherLessonById(
            teacherId,
            lessonId
        );

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Lesson not found or you do not own this lesson."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Lesson details loaded successfully.",
            data: lesson
        });
    } catch (error) {
        console.error("Get teacher lesson details error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load lesson details."
        });
    }
};

// POST create a lesson.
export const createTeacherLessonController = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;

        const {
            course_id,
            lesson_title,
            lesson_description,
            content,
            video_url,
            file_url,
            lesson_order
        } = req.body;

        if (
            !Number.isInteger(course_id) ||
            course_id <= 0 ||
            typeof lesson_title !== "string" ||
            !lesson_title.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid course ID and lesson title are required."
            });
        }

        if (
            lesson_order !== undefined &&
            (!Number.isInteger(lesson_order) || lesson_order < 1)
        ) {
            return res.status(400).json({
                success: false,
                message: "Lesson order must be a positive integer."
            });
        }

        const lesson = await createTeacherLesson(
            teacherId,
            {
                course_id,
                lesson_title: lesson_title.trim(),
                lesson_description,
                content,
                video_url,
                file_url,
                lesson_order
            }
        );

        return res.status(201).json({
            success: true,
            message: "Lesson created successfully.",
            data: lesson
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Failed to create lesson.";

        console.error("Create teacher lesson error:", error);

        return res.status(
            message.startsWith("Course not found") ? 404 : 500
        ).json({
            success: false,
            message
        });
    }
};

// PUT update a lesson.
export const updateTeacherLessonController = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;
        const lessonId = Number(req.params.lessonId);

        if (!isValidId(lessonId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lesson ID."
            });
        }

        const {
            course_id,
            lesson_title,
            lesson_description,
            content,
            video_url,
            file_url,
            lesson_order
        } = req.body;

        if (
            lesson_title !== undefined &&
            (typeof lesson_title !== "string" || !lesson_title.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Lesson title cannot be empty."
            });
        }

        if (
            course_id !== undefined &&
            (!Number.isInteger(course_id) || course_id <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID."
            });
        }

        if (
            lesson_order !== undefined &&
            (!Number.isInteger(lesson_order) || lesson_order < 1)
        ) {
            return res.status(400).json({
                success: false,
                message: "Lesson order must be a positive integer."
            });
        }

        const lesson = await updateTeacherLesson(
            teacherId,
            lessonId,
            {
                course_id,
                lesson_title: lesson_title?.trim(),
                lesson_description,
                content,
                video_url,
                file_url,
                lesson_order
            }
        );

        return res.status(200).json({
            success: true,
            message: "Lesson updated successfully.",
            data: lesson
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Failed to update lesson.";

        console.error("Update teacher lesson error:", error);

        if (message.startsWith("Lesson not found")) {
            return res.status(404).json({
                success: false,
                message
            });
        }

        if (message.startsWith("Course not found")) {
            return res.status(404).json({
                success: false,
                message
            });
        }

        return res.status(400).json({
            success: false,
            message
        });
    }
};

// DELETE a lesson.
export const deleteTeacherLessonController = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;
        const lessonId = Number(req.params.lessonId);

        if (!isValidId(lessonId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lesson ID."
            });
        }

        const result = await deleteTeacherLesson(
            teacherId,
            lessonId
        );

        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Failed to delete lesson.";

        console.error("Delete teacher lesson error:", error);

        if (message.startsWith("Lesson not found")) {
            return res.status(404).json({
                success: false,
                message
            });
        }

        return res.status(500).json({
            success: false,
            message
        });
    }
};
