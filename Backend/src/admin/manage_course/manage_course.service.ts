
import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

export interface CourseApprovalData {
    feedback?: string;
}

interface AdminCourse extends RowDataPacket {
    course_id: number;
    teacher_id: number;
    course_code: string;
    course_title: string;
    description: string | null;
    category: string | null;
    credit_hours: number;
    course_image: string | null;
    status: "draft" | "published" | "archived";
    approval_status: "not_required" | "pending" | "approved" | "rejected";
    approval_feedback: string | null;
    approved_by: number | null;
    approved_at: Date | null;
    teacher_email: string;
}

// GET ALL COURSES WAITING FOR APPROVAL
export const getPendingCourses = async () => {
    const [rows] = await pool.execute<AdminCourse[]>(
        `SELECT
            c.*,
            u.email AS teacher_email
         FROM courses c
         INNER JOIN users u
            ON c.teacher_id = u.user_id
         WHERE c.approval_status = 'pending'
         ORDER BY c.created_at DESC`
    );

    return rows;
};
// GET ALL COURSES CREATED BY TEACHERS
export const getAllTeacherCourses = async () => {
    const [rows] = await pool.execute<AdminCourse[]>(
        `SELECT
            c.*,
            u.email AS teacher_email
         FROM courses c
         INNER JOIN users u
            ON c.teacher_id = u.user_id
         WHERE u.role = 'teacher'
         ORDER BY c.created_at DESC`
    );

    return rows;
};
// GET ONE COURSE
export const getCourseForApproval = async (
    courseId: number
) => {
    const [rows] = await pool.execute<AdminCourse[]>(
        `SELECT
            c.*,
            u.email AS teacher_email
         FROM courses c
         INNER JOIN users u
            ON c.teacher_id = u.user_id
         WHERE c.course_id = ?`,
        [courseId]
    );

    return rows[0] ?? null;
};

// APPROVE COURSE
export const approveCourse = async (
    courseId: number,
    adminId: number
) => {
    const [result] = await pool.execute<ResultSetHeader>(
        `UPDATE courses
         SET approval_status = 'approved',
             status = 'published',
             approved_by = ?,
             approved_at = CURRENT_TIMESTAMP,
             approval_feedback = NULL
         WHERE course_id = ?
           AND approval_status = 'pending'`,
        [adminId, courseId]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return getCourseForApproval(courseId);
};

// REJECT COURSE
export const rejectCourse = async (
    courseId: number,
    adminId: number,
    feedback: string
) => {
    const [result] = await pool.execute<ResultSetHeader>(
        `UPDATE courses
         SET approval_status = 'rejected',
             status = 'draft',
             approved_by = ?,
             approved_at = CURRENT_TIMESTAMP,
             approval_feedback = ?
         WHERE course_id = ?
           AND approval_status = 'pending'`,
        [adminId, feedback, courseId]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return getCourseForApproval(courseId);
};
