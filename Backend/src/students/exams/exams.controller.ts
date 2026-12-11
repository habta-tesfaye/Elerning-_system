import type { Request, Response } from "express";

import {
    getStudentExams,
    getStudentExamById,
    startStudentExam,
    submitStudentExam,
    getStudentExamAttempt
} from "./exams.service.js";

// GET all published exams for the logged-in student.
export const getStudentExamsData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;

        const exams = await getStudentExams(studentId);

        return res.status(200).json({
            success: true,
            message: "Student exams loaded successfully",
            totalExams: exams.length,
            data: exams
        });
    } catch (error) {
        console.error("Get student exams error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load student exams"
        });
    }
};

// GET exam details and questions.
export const getStudentExamDetails = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const examId = Number(req.params.examId);

        if (!Number.isInteger(examId) || examId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam ID"
            });
        }

        const exam = await getStudentExamById(
            studentId,
            examId
        );

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: "Exam not found or you are not enrolled in its course"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Exam details loaded successfully",
            data: exam
        });
    } catch (error) {
        console.error("Get student exam details error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load exam details"
        });
    }
};

// POST start an exam attempt.
export const startStudentExamData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const examId = Number(req.params.examId);

        if (!Number.isInteger(examId) || examId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid exam ID"
            });
        }

        const result = await startStudentExam(
            studentId,
            examId
        );

        return res.status(result.status).json({
            success: result.status === 200 || result.status === 201,
            message: result.message,
            ...("data" in result ? { data: result.data } : {})
        });
    } catch (error) {
        console.error("Start student exam error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to start exam"
        });
    }
};

// POST submit exam answers.
export const submitStudentExamData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const attemptId = Number(req.params.attemptId);

        if (!Number.isInteger(attemptId) || attemptId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid attempt ID"
            });
        }

        const answers = req.body?.answers;

        if (
            !answers ||
            typeof answers !== "object" ||
            Array.isArray(answers)
        ) {
            return res.status(400).json({
                success: false,
                message: "Answers must be provided as an object"
            });
        }

        const answerValues = Object.values(answers);

        if (
            answerValues.some(
                (answer) => typeof answer !== "string"
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Every answer must be a string"
            });
        }

        const result = await submitStudentExam(
            studentId,
            attemptId,
            answers as Record<string, string>
        );

        return res.status(result.status).json({
            success: result.status === 200,
            message: result.message,
            ...("data" in result ? { data: result.data } : {})
        });
    } catch (error) {
        console.error("Submit student exam error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to submit exam"
        });
    }
};

// GET one of the logged-in student's exam attempts.
export const getStudentExamAttemptData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const attemptId = Number(req.params.attemptId);

        if (!Number.isInteger(attemptId) || attemptId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid attempt ID"
            });
        }

        const attempt = await getStudentExamAttempt(
            studentId,
            attemptId
        );

        if (!attempt) {
            return res.status(404).json({
                success: false,
                message: "Exam attempt not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Exam attempt loaded successfully",
            data: attempt
        });
    } catch (error) {
        console.error("Get student exam attempt error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load exam attempt"
        });
    }
};