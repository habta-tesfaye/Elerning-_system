
import type { Request, Response } from "express";

import {
    getTeacherGrades,
    getCourseStudents,
    getGradeById,
    saveStudentGrade
} from "./grades.service.js";

export const listTeacherGrades = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;

        const grades = await getTeacherGrades(teacherId);

        return res.status(200).json({
            success: true,
            message: "Grades loaded successfully",
            total: grades.length,
            data: grades
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to load grades"
        });
    }
};

export const listCourseStudents = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;
        const courseId = Number(req.params.courseId);

        if (!Number.isInteger(courseId) || courseId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid course ID"
            });
        }

        const students = await getCourseStudents(teacherId, courseId);

        return res.status(200).json({
            success: true,
            message: "Course students loaded successfully",
            total: students.length,
            data: students
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to load students"
        });
    }
};

export const getStudentGrade = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;
        const gradeId = Number(req.params.id);

        if (!Number.isInteger(gradeId) || gradeId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid grade ID"
            });
        }

        const grade = await getGradeById(teacherId, gradeId);

        return res.status(200).json({
            success: true,
            message: "Grade loaded successfully",
            data: grade
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error instanceof Error ? error.message : "Grade not found"
        });
    }
};

export const createOrUpdateGrade = async (
    req: Request,
    res: Response
) => {
    try {
        const teacherId = req.user!.userId;

        const result = await saveStudentGrade(teacherId, req.body);

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to save grade"
        });
    }
};
