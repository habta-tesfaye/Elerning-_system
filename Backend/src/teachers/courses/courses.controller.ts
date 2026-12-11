
import type { Request, Response } from "express";

import {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    updateCourseStatus,
    deleteCourse
} from "./courses.service.js";

import type { CourseData, CourseStatus } from "./courses.service.js";

const getTeacherId = (req: Request): number | null => {
    const teacherId = req.user?.userId;

    return typeof teacherId === "number" ? teacherId : null;
};

const getCourseId = (req: Request): number | null => {
    const id = Number(req.params.id);

    return Number.isInteger(id) && id > 0 ? id : null;
};

export const addCourse = async (req: Request, res: Response): Promise<void> => {
    try {
        const teacherId = getTeacherId(req);

        if (!teacherId) {
            res.status(401).json({ success: false, message: "Authentication required" });
            return;
        }

        const course = await createCourse(teacherId, req.body as CourseData);

        res.status(201).json({
            success: true,
            message: "Course created successfully",
            data: course
        });
    } catch (error) {
        console.error("Create course error:", error);

        if (error instanceof Error &&
            error.message.includes("required")) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }

        res.status(500).json({ success: false, message: "Failed to create course" });
    }
};

export const listCourses = async (req: Request, res: Response): Promise<void> => {
    try {
        const teacherId = getTeacherId(req);

        if (!teacherId) {
            res.status(401).json({ success: false, message: "Authentication required" });
            return;
        }

        const courses = await getAllCourses(teacherId);

        res.status(200).json({
            success: true,
            total: courses.length,
            data: courses
        });
    } catch (error) {
        console.error("Get courses error:", error);
        res.status(500).json({ success: false, message: "Failed to get courses" });
    }
};

export const getCourse = async (req: Request, res: Response): Promise<void> => {
    try {
        const teacherId = getTeacherId(req);
        const courseId = getCourseId(req);

        if (!teacherId) {
            res.status(401).json({ success: false, message: "Authentication required" });
            return;
        }

        if (!courseId) {
            res.status(400).json({ success: false, message: "Invalid course ID" });
            return;
        }

        const course = await getCourseById(teacherId, courseId);

        if (!course) {
            res.status(404).json({ success: false, message: "Course not found" });
            return;
        }

        res.status(200).json({ success: true, data: course });
    } catch (error) {
        console.error("Get course error:", error);
        res.status(500).json({ success: false, message: "Failed to get course" });
    }
};

export const editCourse = async (req: Request, res: Response): Promise<void> => {
    try {
        const teacherId = getTeacherId(req);
        const courseId = getCourseId(req);

        if (!teacherId) {
            res.status(401).json({ success: false, message: "Authentication required" });
            return;
        }

        if (!courseId) {
            res.status(400).json({ success: false, message: "Invalid course ID" });
            return;
        }

        const course = await updateCourse(
            teacherId,
            courseId,
            req.body as CourseData
        );

        if (!course) {
            res.status(404).json({ success: false, message: "Course not found" });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Course updated successfully",
            data: course
        });
    } catch (error) {
        console.error("Update course error:", error);

        if (error instanceof Error &&
            error.message.includes("required")) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }

        res.status(500).json({ success: false, message: "Failed to update course" });
    }
};

export const changeCourseStatus = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const teacherId = getTeacherId(req);
        const courseId = getCourseId(req);

        if (!teacherId) {
            res.status(401).json({ success: false, message: "Authentication required" });
            return;
        }

        if (!courseId) {
            res.status(400).json({ success: false, message: "Invalid course ID" });
            return;
        }

        const status = req.body.status as CourseStatus;

        const course = await updateCourseStatus(
            teacherId,
            courseId,
            status
        );

        if (!course) {
            res.status(404).json({ success: false, message: "Course not found" });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Course status updated successfully",
            data: course
        });
    } catch (error) {
        console.error("Update course status error:", error);
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to update status"
        });
    }
};

export const removeCourse = async (req: Request, res: Response): Promise<void> => {
    try {
        const teacherId = getTeacherId(req);
        const courseId = getCourseId(req);

        if (!teacherId) {
            res.status(401).json({ success: false, message: "Authentication required" });
            return;
        }

        if (!courseId) {
            res.status(400).json({ success: false, message: "Invalid course ID" });
            return;
        }

        const deleted = await deleteCourse(teacherId, courseId);

        if (!deleted) {
            res.status(404).json({ success: false, message: "Course not found" });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Course deleted successfully"
        });
    } catch (error) {
        console.error("Delete course error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete course. It may have related records."
        });
    }
};
