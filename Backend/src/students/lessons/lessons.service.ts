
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

// Mark one lesson as completed by the logged-in student.
export const completeStudentLesson = async (
    studentId: number,
    lessonId: number
) => {
    // 1. Check that the student is enrolled in the lesson's course.
    const [lessonRows] = await pool.query<RowDataPacket[]>(
        `SELECT l.lesson_id, l.course_id
         FROM lessons l
         INNER JOIN enrollments e
            ON l.course_id = e.course_id
         WHERE l.lesson_id = ?
           AND e.student_id = ?
           AND e.status IN ('active', 'completed')
         LIMIT 1`,
        [lessonId, studentId]
    );

    if (!lessonRows[0]) {
        throw new Error(
            "Lesson not found or you are not enrolled in this course."
        );
    }

    // 2. Save completion without creating duplicates.
    await pool.query(
        `INSERT INTO lesson_progress (student_id, lesson_id)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE
            completed_at = completed_at`,
        [studentId, lessonId]
    );

    return {
        message: "Lesson marked as completed successfully."
    };
};

// Get completed lessons belonging to the logged-in student.
export const getStudentCompletedLessons = async (
    studentId: number,
    courseId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            lp.progress_id,
            lp.student_id,
            lp.lesson_id,
            lp.completed_at,
            l.lesson_title,
            l.lesson_order,
            l.course_id
         FROM lesson_progress lp
         INNER JOIN lessons l
            ON lp.lesson_id = l.lesson_id
         INNER JOIN enrollments e
            ON l.course_id = e.course_id
         WHERE lp.student_id = ?
           AND l.course_id = ?
           AND e.status IN ('active', 'completed')
         ORDER BY l.lesson_order ASC`,
        [studentId, courseId]
    );

    return rows;
};


export const getStudentCourseProgress = async (
    studentId: number,
    courseId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            COUNT(l.lesson_id) AS totalLessons,
            COUNT(lp.lesson_id) AS completedLessons
         FROM lessons l
         INNER JOIN enrollments e
            ON e.course_id = l.course_id
         LEFT JOIN lesson_progress lp
            ON lp.lesson_id = l.lesson_id
            AND lp.student_id = e.student_id
         WHERE e.student_id = ?
            AND e.course_id = ?
            AND e.status IN ('active', 'completed')`,
        [studentId, courseId]
    );

    const totalLessons = Number(rows[0]?.totalLessons ?? 0);
    const completedLessons = Number(rows[0]?.completedLessons ?? 0);

    const completionPercentage = totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0;

    return {
        courseId,
        totalLessons,
        completedLessons,
        completionPercentage
    };
};
