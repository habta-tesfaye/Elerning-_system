
import pool from "../../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export interface AssignmentData {
    course_id: number;
    title: string;
    description?: string;
    instructions?: string;
    attachment_url?: string;
    total_marks?: number;
    due_date?: string;
}

interface AssignmentRow extends RowDataPacket {
    assignment_id: number;
    course_id: number;
    teacher_id: number;
    title: string;
    description: string | null;
    instructions: string | null;
    attachment_url: string | null;
    total_marks: number;
    due_date: Date | null;
    status: "draft" | "published" | "closed";
    created_at: Date;
    updated_at: Date;
}

export async function createAssignment(
    teacherId: number,
    data: AssignmentData
) {
    // Confirm that this course belongs to the logged-in teacher.
    const [courses] = await pool.execute<RowDataPacket[]>(
        `SELECT course_id
         FROM courses
         WHERE course_id = ? AND teacher_id = ?`,
        [data.course_id, teacherId]
    );

    if (courses.length === 0) {
        throw new Error("Course not found or does not belong to you");
    }

    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO assignments
        (
            course_id,
            teacher_id,
            title,
            description,
            instructions,
            attachment_url,
            total_marks,
            due_date
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            data.course_id,
            teacherId,
            data.title,
            data.description ?? null,
            data.instructions ?? null,
            data.attachment_url ?? null,
            data.total_marks ?? 100,
            data.due_date ?? null
        ]
    );

    return getAssignmentById(teacherId, result.insertId);
}

export async function getAllAssignments(teacherId: number) {
    const [rows] = await pool.execute<AssignmentRow[]>(
        `SELECT *
         FROM assignments
         WHERE teacher_id = ?
         ORDER BY created_at DESC`,
        [teacherId]
    );

    return rows;
}

export async function getAssignmentById(
    teacherId: number,
    assignmentId: number
) {
    const [rows] = await pool.execute<AssignmentRow[]>(
        `SELECT *
         FROM assignments
         WHERE assignment_id = ? AND teacher_id = ?`,
        [assignmentId, teacherId]
    );

    return rows[0] ?? null;
}

export async function updateAssignment(
    teacherId: number,
    assignmentId: number,
    data: AssignmentData
) {
    const existing = await getAssignmentById(teacherId, assignmentId);

    if (!existing) {
        throw new Error("Assignment not found");
    }

    const [courses] = await pool.execute<RowDataPacket[]>(
        `SELECT course_id
         FROM courses
         WHERE course_id = ? AND teacher_id = ?`,
        [data.course_id, teacherId]
    );

    if (courses.length === 0) {
        throw new Error("Course not found or does not belong to you");
    }

    await pool.execute<ResultSetHeader>(
        `UPDATE assignments
         SET course_id = ?,
             title = ?,
             description = ?,
             instructions = ?,
             attachment_url = ?,
             total_marks = ?,
             due_date = ?
         WHERE assignment_id = ? AND teacher_id = ?`,
        [
            data.course_id,
            data.title,
            data.description ?? null,
            data.instructions ?? null,
            data.attachment_url ?? null,
            data.total_marks ?? 100,
            data.due_date ?? null,
            assignmentId,
            teacherId
        ]
    );

    return getAssignmentById(teacherId, assignmentId);
}

export async function updateAssignmentStatus(
    teacherId: number,
    assignmentId: number,
    status: "draft" | "published" | "closed"
) {
    const [result] = await pool.execute<ResultSetHeader>(
        `UPDATE assignments
         SET status = ?
         WHERE assignment_id = ? AND teacher_id = ?`,
        [status, assignmentId, teacherId]
    );

    if (result.affectedRows === 0) {
        throw new Error("Assignment not found");
    }

    return getAssignmentById(teacherId, assignmentId);
}

export async function deleteAssignment(
    teacherId: number,
    assignmentId: number
) {
    const [result] = await pool.execute<ResultSetHeader>(
        `DELETE FROM assignments
         WHERE assignment_id = ? AND teacher_id = ?`,
        [assignmentId, teacherId]
    );

    if (result.affectedRows === 0) {
        throw new Error("Assignment not found");
    }

    return true;
}
