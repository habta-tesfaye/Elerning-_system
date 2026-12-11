import pool from "../../config/database.js";
import type { RowDataPacket } from "mysql2";

// Get all lessons from courses in which the student is enrolled.
export const getStudentLessons = async (studentId: number) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            l.lesson_id,
            l.course_id,
            l.lesson_title,
            l.lesson_description,
            l.lesson_order,
            l.video_url,
            l.file_url,
            l.created_at,
            l.updated_at,

            c.course_code,
            c.course_title

        FROM lessons l

        INNER JOIN courses c
            ON l.course_id = c.course_id

        INNER JOIN enrollments e
            ON c.course_id = e.course_id

        WHERE e.student_id = ?
        AND e.status IN ('active', 'completed')

        ORDER BY c.course_title ASC, l.lesson_order ASC`,
        [studentId]
    );

    return rows;
};

// Get lessons belonging to one enrolled course.
export const getStudentLessonsByCourse = async (
    studentId: number,
    courseId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            l.lesson_id,
            l.course_id,
            l.lesson_title,
            l.lesson_description,
            l.lesson_order,
            l.video_url,
            l.file_url,
            l.created_at,
            l.updated_at,

            c.course_code,
            c.course_title

        FROM lessons l

        INNER JOIN courses c
            ON l.course_id = c.course_id

        INNER JOIN enrollments e
            ON c.course_id = e.course_id

        WHERE e.student_id = ?
        AND e.course_id = ?
        AND e.status IN ('active', 'completed')

        ORDER BY l.lesson_order ASC`,
        [studentId, courseId]
    );

    return rows;
};

// Get details of one lesson, but only if the student is enrolled.
export const getStudentLessonById = async (
    studentId: number,
    lessonId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            l.lesson_id,
            l.course_id,
            l.lesson_title,
            l.lesson_description,
            l.content,
            l.lesson_order,
            l.video_url,
            l.file_url,
            l.created_at,
            l.updated_at,

            c.course_code,
            c.course_title

        FROM lessons l

        INNER JOIN courses c
            ON l.course_id = c.course_id

        INNER JOIN enrollments e
            ON c.course_id = e.course_id

        WHERE e.student_id = ?
        AND l.lesson_id = ?
        AND e.status IN ('active', 'completed')

        LIMIT 1`,
        [studentId, lessonId]
    );

    return rows[0] ?? null;
};