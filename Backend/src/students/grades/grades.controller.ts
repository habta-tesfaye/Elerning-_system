
import type { Request, Response } from "express";

import {
    getStudentGrades,
    getStudentGradesByCourse,
    getStudentGradeById
} from "./grades.service.js";

export const getGrades = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const studentId = req.user!.userId;

        const grades = await getStudentGrades(studentId);

        res.status(200).json({
            success: true,
            message: "Student grades loaded successfully",
            data: grades
        });
    } catch (error) {
        console.error("Get student grades error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load student grades"
        });
    }
};

export const getGradesByCourse = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const courseId = Number(req.params.courseId);

        if (!Number.isInteger(courseId) || courseId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid course ID"
            });
            return;
        }

        const grades = await getStudentGradesByCourse(
            studentId,
            courseId
        );

        res.status(200).json({
            success: true,
            message: "Course grades loaded successfully",
            data: grades
        });
    } catch (error) {
        console.error("Get course grades error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load course grades"
        });
    }
};

export const getGradeById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const gradeId = Number(req.params.id);

        if (!Number.isInteger(gradeId) || gradeId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid grade ID"
            });
            return;
        }

        const grade = await getStudentGradeById(
            studentId,
            gradeId
        );

        res.status(200).json({
            success: true,
            message: "Grade details loaded successfully",
            data: grade
        });
    } catch (error) {
        if (error instanceof Error && error.message === "Grade not found") {
            res.status(404).json({
                success: false,
                message: "Grade not found"
            });
            return;
        }

        console.error("Get grade details error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load grade details"
        });
    }
};
