
import pool from "../../config/database.js";
import type { RowDataPacket } from "mysql2";

export const getStudentGrades = async (studentId: number) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            g.grade_id,
            g.student_id,
            g.course_id,
            g.teacher_id,
            c.course_code,
            c.course_title,
            g.total_marks,
            g.marks_obtained,
            g.grade_letter,
            g.feedback,
            g.graded_at,
            g.updated_at
        FROM grades g
        INNER JOIN courses c
            ON g.course_id = c.course_id
        WHERE g.student_id = ?
        ORDER BY g.graded_at DESC`,
        [studentId]
    );

    return rows;
};

export const getStudentGradesByCourse = async (
    studentId: number,
    courseId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            g.grade_id,
            g.student_id,
            g.course_id,
            g.teacher_id,
            c.course_code,
            c.course_title,
            g.total_marks,
            g.marks_obtained,
            g.grade_letter,
            g.feedback,
            g.graded_at,
            g.updated_at
        FROM grades g
        INNER JOIN courses c
            ON g.course_id = c.course_id
        WHERE g.student_id = ?
          AND g.course_id = ?
        ORDER BY g.graded_at DESC`,
        [studentId, courseId]
    );

    return rows;
};

export const getStudentGradeById = async (
    studentId: number,
    gradeId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            g.grade_id,
            g.student_id,
            g.course_id,
            g.teacher_id,
            c.course_code,
            c.course_title,
            g.total_marks,
            g.marks_obtained,
            g.grade_letter,
            g.feedback,
            g.graded_at,
            g.updated_at
        FROM grades g
        INNER JOIN courses c
            ON g.course_id = c.course_id
        WHERE g.student_id = ?
          AND g.grade_id = ?
        LIMIT 1`,
        [studentId, gradeId]
    );

    const grade = rows[0];

    if (!grade) {
        throw new Error("Grade not found");
    }

    return grade;
};
