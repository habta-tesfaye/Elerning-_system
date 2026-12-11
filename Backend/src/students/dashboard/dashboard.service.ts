
import pool from "../../config/database.js";
import type { RowDataPacket } from "mysql2";

export const getStudentDashboard = async (studentId: number) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            (
                SELECT COUNT(*)
                FROM enrollments
                WHERE student_id = ?
                AND status IN ('active', 'completed')
            ) AS totalCourses,

            (
                SELECT COUNT(*)
                FROM enrollments
                WHERE student_id = ?
                AND status = 'completed'
            ) AS completedCourses,

            (
                SELECT COUNT(*)
                FROM lessons l
                INNER JOIN enrollments e
                    ON l.course_id = e.course_id
                WHERE e.student_id = ?
                AND e.status IN ('active', 'completed')
            ) AS totalLessons,

            (
                SELECT COUNT(*)
                FROM assignments a
                INNER JOIN enrollments e
                    ON a.course_id = e.course_id
                WHERE e.student_id = ?
                AND e.status IN ('active', 'completed')
                AND a.status = 'published'
                AND NOT EXISTS (
                    SELECT 1
                    FROM submissions s
                    WHERE s.assignment_id = a.assignment_id
                    AND s.student_id = ?
                )
            ) AS pendingAssignments,

            (
                SELECT COUNT(*)
                FROM submissions
                WHERE student_id = ?
            ) AS submittedAssignments,

            (
                SELECT COUNT(*)
                FROM exams ex
                INNER JOIN enrollments e
                    ON ex.course_id = e.course_id
                WHERE e.student_id = ?
                AND e.status IN ('active', 'completed')
                AND ex.status = 'published'
            ) AS availableExams,

            (
                SELECT COUNT(*)
                FROM exam_attempts
                WHERE student_id = ?
            ) AS totalExamAttempts,

            (
                SELECT COUNT(*)
                FROM grades
                WHERE student_id = ?
            ) AS gradedCourses`,
        [
            studentId,
            studentId,
            studentId,
            studentId,
            studentId,
            studentId,
            studentId,
            studentId,
            studentId
        ]
    );

   const dashboard = rows[0];

if (!dashboard) {
    throw new Error("Student dashboard data not found");
}

    return {
        totalCourses: Number(dashboard.totalCourses),
        completedCourses: Number(dashboard.completedCourses),
        totalLessons: Number(dashboard.totalLessons),
        pendingAssignments: Number(dashboard.pendingAssignments),
        submittedAssignments: Number(dashboard.submittedAssignments),
        availableExams: Number(dashboard.availableExams),
        totalExamAttempts: Number(dashboard.totalExamAttempts),
        gradedCourses: Number(dashboard.gradedCourses)
    };
};
