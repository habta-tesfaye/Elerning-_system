
import type { Request, Response } from "express";

import {
    getAssignmentSubmissions,
    getSubmissionById,
    gradeSubmission
} from "./submissions.service.js";

// Get logged-in teacher ID
function getTeacherId(req: Request): number | null {
    const teacherId = req.user?.userId;

    if (!teacherId || !Number.isInteger(teacherId)) {
        return null;
    }

    return teacherId;
}

// Get assignment ID
function getAssignmentId(req: Request): number | null {
    const assignmentId = Number(req.params.assignmentId);

    if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
        return null;
    }

    return assignmentId;
}

// Get submission ID
function getSubmissionId(req: Request): number | null {
    const submissionId = Number(req.params.id);

    if (!Number.isInteger(submissionId) || submissionId <= 0) {
        return null;
    }

    return submissionId;
}

// View all submissions for one assignment
export async function listAssignmentSubmissions(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const teacherId = getTeacherId(req);
        const assignmentId = getAssignmentId(req);

        if (!teacherId) {
            res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
            return;
        }

        if (!assignmentId) {
            res.status(400).json({
                success: false,
                message: "Invalid assignment ID"
            });
            return;
        }

        const submissions = await getAssignmentSubmissions(
            teacherId,
            assignmentId
        );

        res.status(200).json({
            success: true,
            total: submissions.length,
            data: submissions
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load submissions"
        });
    }
}

// View one student submission
export async function getStudentSubmission(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const teacherId = getTeacherId(req);
        const submissionId = getSubmissionId(req);

        if (!teacherId) {
            res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
            return;
        }

        if (!submissionId) {
            res.status(400).json({
                success: false,
                message: "Invalid submission ID"
            });
            return;
        }

        const submission = await getSubmissionById(
            teacherId,
            submissionId
        );

        if (!submission) {
            res.status(404).json({
                success: false,
                message: "Submission not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: submission
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to load student submission"
        });
    }
}

// Grade student submission
export async function gradeStudentSubmission(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const teacherId = getTeacherId(req);
        const submissionId = getSubmissionId(req);

        if (!teacherId) {
            res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
            return;
        }

        if (!submissionId) {
            res.status(400).json({
                success: false,
                message: "Invalid submission ID"
            });
            return;
        }

        const { marks_obtained, teacher_feedback } = req.body;

        if (
            marks_obtained === undefined ||
            marks_obtained === null ||
            typeof marks_obtained !== "number"
        ) {
            res.status(400).json({
                success: false,
                message: "Valid numeric marks are required"
            });
            return;
        }

        if (
            teacher_feedback !== undefined &&
            typeof teacher_feedback !== "string"
        ) {
            res.status(400).json({
                success: false,
                message: "Teacher feedback must be text"
            });
            return;
        }

        const submission = await gradeSubmission(
            teacherId,
            submissionId,
            marks_obtained,
            teacher_feedback ?? ""
        );

        res.status(200).json({
            success: true,
            message: "Student submission graded successfully",
            data: submission
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to grade student submission"
        });
    }
}
