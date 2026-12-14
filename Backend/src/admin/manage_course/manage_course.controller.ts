
import type { Request, Response } from "express";

import {
    getPendingCourses,
    getAllTeacherCourses,
    getCourseForApproval,
    approveCourse,
    rejectCourse
} from "./manage_course.service.js";
// GET ADMIN ID
const getAdminId = (req: Request): number | null => {
    const adminId = req.user?.userId;

    return typeof adminId === "number" ? adminId : null;
};

// GET COURSE ID
const getCourseId = (req: Request): number | null => {
    const id = Number(req.params.id);

    return Number.isInteger(id) && id > 0 ? id : null;
};

// =====================================
// GET PENDING COURSES
// =====================================
export const listPendingCourses = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const courses = await getPendingCourses();

        res.status(200).json({
            success: true,
            total: courses.length,
            data: courses
        });
    } catch (error) {
        console.error("Get pending courses error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to get pending courses"
        });
    }
};

// GET ALL TEACHER COURSES
export const listAllTeacherCourses = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const courses = await getAllTeacherCourses();

        res.status(200).json({
            success: true,
            total: courses.length,
            data: courses
        });
    } catch (error) {
        console.error("Get all teacher courses error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to get teacher courses"
        });
    }
};
// =====================================
// GET COURSE DETAILS
// =====================================
export const getCourseDetails = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const courseId = getCourseId(req);

        if (!courseId) {
            res.status(400).json({
                success: false,
                message: "Invalid course ID"
            });
            return;
        }

        const course = await getCourseForApproval(courseId);

        if (!course) {
            res.status(404).json({
                success: false,
                message: "Course not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: course
        });
    } catch (error) {
        console.error("Get course details error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to get course details"
        });
    }
};

// =====================================
// APPROVE COURSE
// =====================================
export const approveCourseController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = getAdminId(req);
        const courseId = getCourseId(req);

        if (!adminId) {
            res.status(401).json({
                success: false,
                message: "Authentication required"
            });
            return;
        }

        if (!courseId) {
            res.status(400).json({
                success: false,
                message: "Invalid course ID"
            });
            return;
        }

        const course = await approveCourse(courseId, adminId);

        if (!course) {
            res.status(404).json({
                success: false,
                message: "Pending course not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Course approved and published successfully",
            data: course
        });
    } catch (error) {
        console.error("Approve course error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to approve course"
        });
    }
};

// =====================================
// REJECT COURSE
// =====================================
export const rejectCourseController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = getAdminId(req);
        const courseId = getCourseId(req);

        if (!adminId) {
            res.status(401).json({
                success: false,
                message: "Authentication required"
            });
            return;
        }

        if (!courseId) {
            res.status(400).json({
                success: false,
                message: "Invalid course ID"
            });
            return;
        }

        const feedback = req.body.feedback;

        if (
            typeof feedback !== "string" ||
            !feedback.trim()
        ) {
            res.status(400).json({
                success: false,
                message: "Rejection feedback is required"
            });
            return;
        }

        const course = await rejectCourse(
            courseId,
            adminId,
            feedback.trim()
        );

        if (!course) {
            res.status(404).json({
                success: false,
                message: "Pending course not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Course rejected successfully",
            data: course
        });
    } catch (error) {
        console.error("Reject course error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to reject course"
        });
    }
};
