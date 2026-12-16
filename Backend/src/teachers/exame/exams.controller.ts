
import type { Request, Response } from "express";

import {
    createExam,
    getAllExams,
    getExamById,
    updateExam,
    updateExamStatus,
    deleteExam,
    saveExamPdf
} from "./exams.service.js";

// Get logged-in teacher ID
function getTeacherId(req: Request): number | null {
    const teacherId = req.user?.userId;

    if (
        typeof teacherId !== "number" ||
        !Number.isInteger(teacherId)
    ) {
        return null;
    }

    return teacherId;
}

// Validate exam ID
function getExamId(req: Request): number | null {
    const examId = Number(req.params.id);

    if (!Number.isInteger(examId) || examId <= 0) {
        return null;
    }

    return examId;
}

// Create exam
export async function createTeacherExam(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        const {
            course_id,
            exam_title,
            description,
            exam_type,
            total_marks,
            duration_minutes,
            start_time,
            end_time
        } = req.body;

        if (
            course_id === undefined ||
            !Number.isInteger(Number(course_id)) ||
            Number(course_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid course ID is required"
            });
        }

        if (
            typeof exam_title !== "string" ||
            !exam_title.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Exam title is required"
            });
        }

        if (
            duration_minutes === undefined ||
            !Number.isInteger(Number(duration_minutes)) ||
            Number(duration_minutes) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid exam duration is required"
            });
        }

        const exam = await createExam(teacherId, {
            course_id: Number(course_id),
            exam_title,
            description,
            ...(exam_type !== undefined
                ? { exam_type }
                : {}),
            ...(total_marks !== undefined
                ? { total_marks: Number(total_marks) }
                : {}),
            duration_minutes: Number(duration_minutes),
            start_time: start_time ?? null,
            end_time: end_time ?? null
        });

        return res.status(201).json({
            success: true,
            message: "Exam created successfully",
            data: exam
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to create exam";

        return res.status(400).json({
            success: false,
            message
        });
    }
}

// Get all teacher exams
export async function listTeacherExams(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        const exams = await getAllExams(teacherId);

        return res.status(200).json({
            success: true,
            total: exams.length,
            data: exams
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to load exams";

        return res.status(500).json({
            success: false,
            message
        });
    }
}

// Get one exam
export async function getTeacherExam(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);
        const examId = getExamId(req);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        if (!examId) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam ID"
            });
        }

        const exam = await getExamById(
            teacherId,
            examId
        );

        return res.status(200).json({
            success: true,
            data: exam
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to load exam";

        return res.status(404).json({
            success: false,
            message
        });
    }
}

// Update exam
export async function updateTeacherExam(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);
        const examId = getExamId(req);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        if (!examId) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam ID"
            });
        }

        const {
            course_id,
            exam_title,
            description,
            exam_type,
            total_marks,
            duration_minutes,
            start_time,
            end_time
        } = req.body;

        if (
            course_id === undefined ||
            !Number.isInteger(Number(course_id)) ||
            Number(course_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid course ID is required"
            });
        }

        if (
            typeof exam_title !== "string" ||
            !exam_title.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Exam title is required"
            });
        }

        if (
            duration_minutes === undefined ||
            !Number.isInteger(Number(duration_minutes)) ||
            Number(duration_minutes) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid exam duration is required"
            });
        }

        const exam = await updateExam(
            teacherId,
            examId,
            {
                course_id: Number(course_id),
                exam_title,
                description,
                ...(exam_type !== undefined
                    ? { exam_type }
                    : {}),
                ...(total_marks !== undefined
                    ? { total_marks: Number(total_marks) }
                    : {}),
                duration_minutes: Number(duration_minutes),
                start_time: start_time ?? null,
                end_time: end_time ?? null
            }
        );

        return res.status(200).json({
            success: true,
            message: "Exam updated successfully",
            data: exam
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to update exam";

        return res.status(400).json({
            success: false,
            message
        });
    }
}

// Upload original PDF exam
export async function uploadTeacherExamPdf(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);
        const examId = getExamId(req);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        if (!examId) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam ID"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF file"
            });
        }

        if (req.file.mimetype !== "application/pdf") {
            return res.status(400).json({
                success: false,
                message: "Only PDF files are allowed"
            });
        }

        const fileUrl =
            `/uploads/questions/${req.file.filename}`;

        const exam = await saveExamPdf(
            teacherId,
            examId,
            fileUrl
        );

        return res.status(200).json({
            success: true,
            message: "Exam PDF uploaded successfully",
            data: {
                exam_id: exam.exam_id,
                exam_type: exam.exam_type,
                exam_file_url: exam.exam_file_url,
                original_name: req.file.originalname,
                size: req.file.size
            }
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to upload exam PDF";

        return res.status(400).json({
            success: false,
            message
        });
    }
}

// Change exam status
export async function changeTeacherExamStatus(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);
        const examId = getExamId(req);
        const { status } = req.body;

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        if (!examId) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam ID"
            });
        }

        if (
            typeof status !== "string" ||
            !["draft", "published", "closed"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Status must be draft, published, or closed"
            });
        }

        const exam = await updateExamStatus(
            teacherId,
            examId,
            status as "draft" | "published" | "closed"
        );

        return res.status(200).json({
            success: true,
            message: "Exam status updated successfully",
            data: exam
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to update exam status";

        return res.status(400).json({
            success: false,
            message
        });
    }
}

// Delete exam
export async function deleteTeacherExam(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);
        const examId = getExamId(req);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        if (!examId) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam ID"
            });
        }

        const result = await deleteExam(
            teacherId,
            examId
        );

        return res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to delete exam";

        return res.status(400).json({
            success: false,
            message
        });
    }
}
