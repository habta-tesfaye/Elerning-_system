
import type { Request, Response } from "express";
import path from "node:path";

import {
    createQuestion,
    getExamQuestions,
    getQuestionById,
    updateQuestion,
    deleteQuestion,
    checkExamOwnership,
    updateQuestionReviewStatus
} from "./questions.service.js";

import type { QuestionInput } from "./questions.service.js";

import { getExamById } from "../exame/exams.service.js";
import { extractPdfText } from "./questions.pdf.service.js";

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
export async function uploadQuestionAttachment(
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
                message: "Valid exam ID is required"
            });
        }

        const ownsExam = await checkExamOwnership(
            teacherId,
            examId
        );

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

        const fileExtension = path.extname(
            req.file.originalname
        ).toLowerCase();

        const attachmentType =
            fileExtension === ".pdf" ? "pdf" : "image";

        const attachmentUrl =
            `/uploads/questions/${req.file.filename}`;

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
        const message =
            error instanceof Error
                ? error.message
                : "Failed to upload attachment";

        return res.status(500).json({
            success: false,
            message
        });
    }
}

// Approve or reject a question
export async function reviewTeacherQuestion(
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

        const { review_status } = req.body as {
            review_status?: string;
        };

        if (
            review_status !== "approved" &&
            review_status !== "rejected"
        ) {
            return res.status(400).json({
                success: false,
                message: "Review status must be approved or rejected"
            });
        }

        const question = await updateQuestionReviewStatus(
            teacherId,
            examId,
            questionId,
            review_status
        );

        return res.status(200).json({
            success: true,
            message: `Question ${review_status} successfully`,
            data: question
        });
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Failed to review question";

        return res.status(400).json({
            success: false,
            message
        });
    }
}

// Extract text from uploaded exam PDF
export async function extractTeacherExamPdf(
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

        // Verify exam ownership.
        const exam = await getExamById(
            teacherId,
            examId
        );

        if (!exam.exam_file_url) {
            return res.status(400).json({
                success: false,
                message: "No PDF has been uploaded for this exam"
            });
        }

        const fileName = path.basename(
            exam.exam_file_url
        );

        const filePath = path.resolve(
            process.cwd(),
            "uploads",
            "questions",
            fileName
        );

        const result = await extractPdfText(filePath);

        return res.status(200).json({
            success: true,
            message: "PDF text extracted successfully",
            data: {
                exam_id: examId,
                total_pages: result.totalPages,
                extracted_text: result.text,
                pages: result.pages
            }
        });
    } catch (error) {
        console.error("PDF extraction error:", error);

        const message =
            error instanceof Error
                ? error.message
                : "PDF extraction failed";

        return res.status(400).json({
            success: false,
            message
        });
    }
}
