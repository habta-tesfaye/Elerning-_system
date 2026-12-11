
import pool from "../../config/database.js";
import type { RowDataPacket } from "mysql2";

export interface TeacherDashboardStats {
    totalCourses: number;
    publishedCourses: number;
    totalStudents: number;
    totalLessons: number;
    totalAssignments: number;
    pendingSubmissions: number;
    totalExams: number;
}

export const getTeacherDashboardStats = async (
    teacherId: number
): Promise<TeacherDashboardStats> => {

    const [rows] = await pool.query<RowDataPacket[]>(
        `
        SELECT
            (
                SELECT COUNT(*)
                FROM courses
                WHERE teacher_id = ?
            ) AS totalCourses,

            (
                SELECT COUNT(*)
                FROM courses
                WHERE teacher_id = ?
                AND status = 'published'
            ) AS publishedCourses,

            (
                SELECT COUNT(DISTINCT e.student_id)
                FROM enrollments e
                INNER JOIN courses c
                    ON e.course_id = c.course_id
                WHERE c.teacher_id = ?
                AND e.status = 'active'
            ) AS totalStudents,

            (
                SELECT COUNT(*)
                FROM lessons l
                INNER JOIN courses c
                    ON l.course_id = c.course_id
                WHERE c.teacher_id = ?
            ) AS totalLessons,

            (
                SELECT COUNT(*)
                FROM assignments
                WHERE teacher_id = ?
            ) AS totalAssignments,

            (
                SELECT COUNT(*)
                FROM submissions s
                INNER JOIN assignments a
                    ON s.assignment_id = a.assignment_id
                WHERE a.teacher_id = ?
                AND s.status IN ('submitted', 'late', 'resubmission')
            ) AS pendingSubmissions,

            (
                SELECT COUNT(*)
                FROM exams
                WHERE teacher_id = ?
            ) AS totalExams
        `,
        [
            teacherId,
            teacherId,
            teacherId,
            teacherId,
            teacherId,
            teacherId,
            teacherId
        ]
    );

    const stats = rows[0];

    if (!stats) {
        throw new Error("Teacher dashboard statistics not found");
    }

    return {
        totalCourses: Number(stats.totalCourses),
        publishedCourses: Number(stats.publishedCourses),
        totalStudents: Number(stats.totalStudents),
        totalLessons: Number(stats.totalLessons),
        totalAssignments: Number(stats.totalAssignments),
        pendingSubmissions: Number(stats.pendingSubmissions),
        totalExams: Number(stats.totalExams)
    };
};
