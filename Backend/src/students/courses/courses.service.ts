
import pool from "../../config/database.js";
import type { RowDataPacket } from "mysql2";

// Get all courses in which the student is enrolled.
export const getStudentCourses = async (studentId: number) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            c.course_id,
            c.course_code,
            c.course_title,
            c.description,
            c.category,
            c.credit_hours,
            c.course_image,
            c.status AS course_status,
            e.enrollment_id,
            e.enrollment_date,
            e.status AS enrollment_status,
            u.user_id AS teacher_id,
            u.email AS teacher_email,
            tp.first_name AS teacher_first_name,
            tp.middle_name AS teacher_middle_name,
            tp.last_name AS teacher_last_name
        FROM enrollments e
        INNER JOIN courses c ON e.course_id = c.course_id
        LEFT JOIN users u ON c.teacher_id = u.user_id
        LEFT JOIN teacher_profiles tp ON u.user_id = tp.user_id
        WHERE e.student_id = ?
        AND e.status IN ('active', 'completed')
        ORDER BY e.enrollment_date DESC`,
        [studentId]
    );

    return rows;
};

// Get details of one course belonging to the student.
export const getStudentCourseById = async (
    studentId: number,
    courseId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            c.course_id,
            c.course_code,
            c.course_title,
            c.description,
            c.category,
            c.credit_hours,
            c.course_image,
            c.status AS course_status,
            e.enrollment_id,
            e.enrollment_date,
            e.status AS enrollment_status,
            u.user_id AS teacher_id,
            u.email AS teacher_email,
            tp.first_name AS teacher_first_name,
            tp.middle_name AS teacher_middle_name,
            tp.last_name AS teacher_last_name
        FROM enrollments e
        INNER JOIN courses c ON e.course_id = c.course_id
        LEFT JOIN users u ON c.teacher_id = u.user_id
        LEFT JOIN teacher_profiles tp ON u.user_id = tp.user_id
        WHERE e.student_id = ?
        AND e.course_id = ?
        AND e.status IN ('active', 'completed')
        LIMIT 1`,
        [studentId, courseId]
    );

    return rows[0] ?? null;
};

// Get all published courses available for student enrollment.
export const getAvailableCourses = async (studentId: number) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            c.course_id,
            c.course_code,
            c.course_title,
            c.description,
            c.category,
            c.credit_hours,
            c.course_image,
            c.status AS course_status,

            CASE
                WHEN e.enrollment_id IS NOT NULL THEN 1
                ELSE 0
            END AS is_enrolled,

            e.enrollment_status,

            u.user_id AS teacher_id,
            u.email AS teacher_email,

            tp.first_name AS teacher_first_name,
            tp.middle_name AS teacher_middle_name,
            tp.last_name AS teacher_last_name

        FROM courses c

        LEFT JOIN (
            SELECT
                enrollment_id,
                course_id,
                status AS enrollment_status
            FROM enrollments
            WHERE student_id = ?
            AND status IN ('active', 'completed')
        ) e ON c.course_id = e.course_id

        LEFT JOIN users u
            ON c.teacher_id = u.user_id

        LEFT JOIN teacher_profiles tp
            ON u.user_id = tp.user_id

        WHERE c.status = 'published'

        ORDER BY c.course_title ASC`,
        [studentId]
    );

    return rows;
};
