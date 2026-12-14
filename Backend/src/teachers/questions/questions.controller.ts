
import type { Request, Response } from "express";
import path from "node:path";
import {
    createQuestion,
    getExamQuestions,
    getQuestionById,
    updateQuestion,
    deleteQuestion
} from "./questions.service.js";
import { checkExamOwnership } from "./questions.service.js";
import type { QuestionInput } from "./questions.service.js";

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
    const examId = Number(req.params.examId);

    if (!Number.isInteger(examId) || examId <= 0) {
        return null;
    }

    return examId;
}

// Validate question ID
function getQuestionId(req: Request): number | null {
    const questionId = Number(req.params.questionId);

    if (!Number.isInteger(questionId) || questionId <= 0) {
        return null;
    }

    return questionId;
}

// Create question
export async function createTeacherQuestion(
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

        const question = await createQuestion(
            teacherId,
            examId,
            req.body as QuestionInput
        );

        return res.status(201).json({
            success: true,
            message: "Question created successfully",
            data: question
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to create question";

        return res.status(400).json({
            success: false,
            message
        });
    }
}

// Get all questions for an exam
export async function listTeacherQuestions(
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

        const questions = await getExamQuestions(
            teacherId,
            examId
        );

        return res.status(200).json({
            success: true,
            total: questions.length,
            data: questions
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to load questions";

        return res.status(404).json({
            success: false,
            message
        });
    }
}

// Get one question
export async function getTeacherQuestion(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);
        const examId = getExamId(req);
        const questionId = getQuestionId(req);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        if (!examId || !questionId) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam or question ID"
            });
        }

        const question = await getQuestionById(
            teacherId,
            examId,
            questionId
        );

        return res.status(200).json({
            success: true,
            data: question
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to load question";

        return res.status(404).json({
            success: false,
            message
        });
    }
}

// Update question
export async function updateTeacherQuestion(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);
        const examId = getExamId(req);
        const questionId = getQuestionId(req);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        if (!examId || !questionId) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam or question ID"
            });
        }

        const question = await updateQuestion(
            teacherId,
            examId,
            questionId,
            req.body as QuestionInput
        );

        return res.status(200).json({
            success: true,
            message: "Question updated successfully",
            data: question
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to update question";

        return res.status(400).json({
            success: false,
            message
        });
    }
}

// Delete question
export async function deleteTeacherQuestion(
    req: Request,
    res: Response
) {
    try {
        const teacherId = getTeacherId(req);
        const examId = getExamId(req);
        const questionId = getQuestionId(req);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        if (!examId || !questionId) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam or question ID"
            });
        }

        const result = await deleteQuestion(
            teacherId,
            examId,
            questionId
        );

        return res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to delete question";

        return res.status(400).json({
            success: false,
            message
        });
    }
}
// Upload question attachment

export async function uploadQuestionAttachment(req: Request, res: Response) {
    try {
        const teacherId = getTeacherId(req);
        const examId = Number(req.params.examId);

        if (!teacherId) {
            return res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
        }

        if (!Number.isInteger(examId) || examId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid exam ID is required"
            });
        }

        const ownsExam = await checkExamOwnership(teacherId, examId);

        if (!ownsExam) {
            return res.status(404).json({
                success: false,
                message: "Exam not found or does not belong to you"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a PDF or image file"
            });
        }

        const fileExtension = path.extname(req.file.originalname).toLowerCase();
        const attachmentType = fileExtension === ".pdf" ? "pdf" : "image";
        const attachmentUrl = `/uploads/questions/${req.file.filename}`;

        return res.status(201).json({
            success: true,
            message: "Question attachment uploaded successfully",
            data: {
                attachment_url: attachmentUrl,
                attachment_type: attachmentType,
                original_name: req.file.originalname,
                size: req.file.size
            }
        });

    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Failed to upload attachment";

        return res.status(500).json({
            success: false,
            message
        });
    }
}
