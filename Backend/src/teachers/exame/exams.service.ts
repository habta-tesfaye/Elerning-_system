
import pool from "../../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

// Supported exam types
export type ExamType = "online" | "pdf";

// Exam database structure
interface ExamRow extends RowDataPacket {
    exam_id: number;
    course_id: number;
    teacher_id: number;
    exam_title: string;
    description: string | null;
    exam_type: ExamType;
    exam_file_url: string | null;
    total_marks: number;
    duration_minutes: number;
    start_time: Date | null;
    end_time: Date | null;
    status: "draft" | "published" | "closed";
    created_at: Date;
    updated_at: Date;
}

interface ExamInput {
    course_id: number;
    exam_title: string;
    description?: string;
    exam_type?: ExamType;
    total_marks?: number;
    duration_minutes: number;
    start_time?: string | null;
    end_time?: string | null;
}

type ExamStatus = "draft" | "published" | "closed";

// Check whether the course belongs to this teacher
async function checkCourseOwnership(
    teacherId: number,
    courseId: number
): Promise<boolean> {
    const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT course_id
         FROM courses
         WHERE course_id = ? AND teacher_id = ?`,
        [courseId, teacherId]
    );

    return rows.length > 0;
}

// Create a new exam
export async function createExam(
    teacherId: number,
    data: ExamInput
) {
    const ownsCourse = await checkCourseOwnership(
        teacherId,
        data.course_id
    );

    if (!ownsCourse) {
        throw new Error("Course not found or does not belong to you");
    }

    if (!data.exam_title?.trim()) {
        throw new Error("Exam title is required");
    }

    if (
        !Number.isInteger(data.duration_minutes) ||
        data.duration_minutes <= 0
    ) {
        throw new Error("Duration must be a positive number");
    }

    const totalMarks = data.total_marks ?? 100;

    if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
        throw new Error("Total marks must be greater than zero");
    }

    const examType = data.exam_type ?? "online";

    if (!["online", "pdf"].includes(examType)) {
        throw new Error("Invalid exam type");
    }

    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO exams
        (
            course_id,
            teacher_id,
            exam_title,
            description,
            exam_type,
            total_marks,
            duration_minutes,
            start_time,
            end_time,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')`,
        [
            data.course_id,
            teacherId,
            data.exam_title.trim(),
            data.description ?? null,
            examType,
            totalMarks,
            data.duration_minutes,
            data.start_time ?? null,
            data.end_time ?? null
        ]
    );

    return getExamById(teacherId, result.insertId);
}

// Get all exams belonging to the teacher
export async function getAllExams(teacherId: number) {
    const [rows] = await pool.execute<ExamRow[]>(
        `SELECT
            exam_id,
            course_id,
            teacher_id,
            exam_title,
            description,
            exam_type,
            exam_file_url,
            total_marks,
            duration_minutes,
            start_time,
            end_time,
            status,
            created_at,
            updated_at
         FROM exams
         WHERE teacher_id = ?
         ORDER BY created_at DESC`,
        [teacherId]
    );

    return rows;
}

// Get one exam
export async function getExamById(
    teacherId: number,
    examId: number
) {
    const [rows] = await pool.execute<ExamRow[]>(
        `SELECT *
         FROM exams
         WHERE exam_id = ? AND teacher_id = ?`,
        [examId, teacherId]
    );

    const exam = rows[0];

    if (!exam) {
        throw new Error("Exam not found");
    }

    return exam;
}

// Update exam information
export async function updateExam(
    teacherId: number,
    examId: number,
    data: ExamInput
) {
    await getExamById(teacherId, examId);

    const ownsCourse = await checkCourseOwnership(
        teacherId,
        data.course_id
    );

    if (!ownsCourse) {
        throw new Error("Course not found or does not belong to you");
    }

    if (!data.exam_title?.trim()) {
        throw new Error("Exam title is required");
    }

    if (
        !Number.isInteger(data.duration_minutes) ||
        data.duration_minutes <= 0
    ) {
        throw new Error("Duration must be a positive number");
    }

    const totalMarks = data.total_marks ?? 100;

    if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
        throw new Error("Total marks must be greater than zero");
    }

    const examType = data.exam_type ?? "online";

    if (!["online", "pdf"].includes(examType)) {
        throw new Error("Invalid exam type");
    }

    await pool.execute<ResultSetHeader>(
        `UPDATE exams
         SET
            course_id = ?,
            exam_title = ?,
            description = ?,
            exam_type = ?,
            total_marks = ?,
            duration_minutes = ?,
            start_time = ?,
            end_time = ?
         WHERE exam_id = ? AND teacher_id = ?`,
        [
            data.course_id,
            data.exam_title.trim(),
            data.description ?? null,
            examType,
            totalMarks,
            data.duration_minutes,
            data.start_time ?? null,
            data.end_time ?? null,
            examId,
            teacherId
        ]
    );

    return getExamById(teacherId, examId);
}

// Save uploaded PDF to an exam
export async function saveExamPdf(
    teacherId: number,
    examId: number,
    fileUrl: string
) {
    if (!fileUrl.trim()) {
        throw new Error("PDF file URL is required");
    }

    await getExamById(teacherId, examId);

    await pool.execute<ResultSetHeader>(
        `UPDATE exams
         SET
            exam_type = 'pdf',
            exam_file_url = ?
         WHERE exam_id = ? AND teacher_id = ?`,
        [fileUrl, examId, teacherId]
    );

    return getExamById(teacherId, examId);
}

// Change exam status
export async function updateExamStatus(
    teacherId: number,
    examId: number,
    status: ExamStatus
) {
    const allowedStatuses: ExamStatus[] = [
        "draft",
        "published",
        "closed"
    ];

    if (!allowedStatuses.includes(status)) {
        throw new Error("Invalid exam status");
    }

    await getExamById(teacherId, examId);

    await pool.execute<ResultSetHeader>(
        `UPDATE exams
         SET status = ?
         WHERE exam_id = ? AND teacher_id = ?`,
        [status, examId, teacherId]
    );

    return getExamById(teacherId, examId);
}

// Delete an exam
export async function deleteExam(
    teacherId: number,
    examId: number
) {
    await getExamById(teacherId, examId);

    const [result] = await pool.execute<ResultSetHeader>(
        `DELETE FROM exams
         WHERE exam_id = ? AND teacher_id = ?`,
        [examId, teacherId]
    );

    if (result.affectedRows === 0) {
        throw new Error("Exam could not be deleted");
    }

    return {
        exam_id: examId,
        message: "Exam deleted successfully"
    };
}
