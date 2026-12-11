
import type { Request, Response } from "express";

import {
    createAssignment,
    getAllAssignments,
    getAssignmentById,
    updateAssignment,
    updateAssignmentStatus,
    deleteAssignment
} from "./assignments.service.js";

import type { AssignmentData } from "./assignments.service.js";

// Get logged-in teacher ID
function getTeacherId(req: Request): number | null {
    const teacherId = req.user?.userId;

    if (!teacherId || !Number.isInteger(teacherId)) {
        return null;
    }

    return teacherId;
}

// Get assignment ID from URL
function getAssignmentId(req: Request): number | null {
    const assignmentId = Number(req.params.id);

    if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
        return null;
    }

    return assignmentId;
}

// Create assignment
export async function addAssignment(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const teacherId = getTeacherId(req);

        if (!teacherId) {
            res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
            return;
        }

        const data = req.body as AssignmentData;

        if (
            !data.course_id ||
            !data.title ||
            typeof data.title !== "string"
        ) {
            res.status(400).json({
                success: false,
                message: "Course ID and assignment title are required"
            });
            return;
        }

        const assignment = await createAssignment(teacherId, data);

        res.status(201).json({
            success: true,
            message: "Assignment created successfully",
            data: assignment
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to create assignment"
        });
    }
}

// Get all teacher assignments
export async function listAssignments(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const teacherId = getTeacherId(req);

        if (!teacherId) {
            res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
            return;
        }

        const assignments = await getAllAssignments(teacherId);

        res.status(200).json({
            success: true,
            total: assignments.length,
            data: assignments
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to load assignments"
        });
    }
}

// Get one assignment
export async function getAssignment(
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

        const assignment = await getAssignmentById(
            teacherId,
            assignmentId
        );

        if (!assignment) {
            res.status(404).json({
                success: false,
                message: "Assignment not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: assignment
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to load assignment"
        });
    }
}

// Update assignment
export async function editAssignment(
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

        const data = req.body as AssignmentData;

        if (
            !data.course_id ||
            !data.title ||
            typeof data.title !== "string"
        ) {
            res.status(400).json({
                success: false,
                message: "Course ID and assignment title are required"
            });
            return;
        }

        const assignment = await updateAssignment(
            teacherId,
            assignmentId,
            data
        );

        res.status(200).json({
            success: true,
            message: "Assignment updated successfully",
            data: assignment
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to update assignment"
        });
    }
}

// Publish, close, or return assignment to draft
export async function changeAssignmentStatus(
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

        const { status } = req.body;

        if (
            !["draft", "published", "closed"].includes(status)
        ) {
            res.status(400).json({
                success: false,
                message: "Status must be draft, published, or closed"
            });
            return;
        }

        const assignment = await updateAssignmentStatus(
            teacherId,
            assignmentId,
            status
        );

        res.status(200).json({
            success: true,
            message: "Assignment status updated successfully",
            data: assignment
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to update assignment status"
        });
    }
}

// Delete assignment
export async function removeAssignment(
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

        await deleteAssignment(teacherId, assignmentId);

        res.status(200).json({
            success: true,
            message: "Assignment deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to delete assignment"
        });
    }
}
