import type { Request, Response } from "express";

import {
    getStudentAssignments,
    getStudentAssignmentById,
    getStudentAssignmentSubmission,
    submitStudentAssignment
} from "./assignments.service.js";

// GET all published assignments for the logged-in student.
export const getStudentAssignmentsData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;

        const assignments = await getStudentAssignments(studentId);

        return res.status(200).json({
            success: true,
            message: "Student assignments loaded successfully",
            totalAssignments: assignments.length,
            data: assignments
        });
    } catch (error) {
        console.error("Get student assignments error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load student assignments"
        });
    }
};

// GET details of one assignment.
export const getStudentAssignmentDetails = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const assignmentId = Number(req.params.assignmentId);

        if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid assignment ID"
            });
        }

        const assignment = await getStudentAssignmentById(
            studentId,
            assignmentId
        );

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found or you are not enrolled in its course"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Assignment details loaded successfully",
            data: assignment
        });
    } catch (error) {
        console.error("Get assignment details error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load assignment details"
        });
    }
};

// GET the student's submission and teacher feedback.
export const getStudentSubmissionData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const assignmentId = Number(req.params.assignmentId);

        if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid assignment ID"
            });
        }

        const submission = await getStudentAssignmentSubmission(
            studentId,
            assignmentId
        );

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Submission not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Assignment submission loaded successfully",
            data: submission
        });
    } catch (error) {
        console.error("Get student submission error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load assignment submission"
        });
    }
};

// POST a new assignment submission or requested resubmission.
export const submitStudentAssignmentData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;
        const assignmentId = Number(req.params.assignmentId);

        if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid assignment ID"
            });
        }

        const answerText =
            typeof req.body.answer_text === "string"
                ? req.body.answer_text.trim()
                : "";

        const fileUrl =
            typeof req.body.file_url === "string"
                ? req.body.file_url.trim()
                : "";

        if (!answerText && !fileUrl) {
            return res.status(400).json({
                success: false,
                message: "Provide an answer or a file URL"
            });
        }

        const result = await submitStudentAssignment(
            studentId,
            assignmentId,
            {
                answerText: answerText || null,
                fileUrl: fileUrl || null
            }
        );

        return res.status(result.status).json({
            success: result.status === 200 || result.status === 201,
            message: result.message
        });
    } catch (error) {
        console.error("Submit student assignment error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to submit assignment"
        });
    }
};