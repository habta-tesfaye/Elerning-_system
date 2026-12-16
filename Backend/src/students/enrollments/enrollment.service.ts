
import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

// Enroll a student in a published course.
export const enrollStudentInCourse = async (
    studentId: number,
    courseId: number
) => {
    // 1. Check whether student enrollment is enabled.
    const [settingRows] = await pool.query<RowDataPacket[]>(
        `SELECT setting_value
         FROM system_settings
         WHERE setting_key = ?
         LIMIT 1`,
        ["student_enrollment"]
    );

    const enrollmentEnabled =
        String(settingRows[0]?.setting_value ?? "true").toLowerCase() === "true";

    if (!enrollmentEnabled) {
        throw new Error("Student enrollment is currently disabled.");
    }

    // 2. Check whether the course exists.
    const [courseRows] = await pool.query<RowDataPacket[]>(
        `SELECT course_id, status
         FROM courses
         WHERE course_id = ?
         LIMIT 1`,
        [courseId]
    );

    const course = courseRows[0];

    if (!course) {
        throw new Error("Course not found.");
    }

    // 3. Only published courses can be joined.
    if (course.status !== "published") {
        throw new Error("This course is not available for enrollment.");
    }

    // 4. Check existing enrollment.
    const [enrollmentRows] = await pool.query<RowDataPacket[]>(
        `SELECT enrollment_id, status
         FROM enrollments
         WHERE student_id = ?
         AND course_id = ?
         LIMIT 1`,
        [studentId, courseId]
    );

    const enrollment = enrollmentRows[0];

    if (enrollment) {
        // Reactivate a cancelled enrollment.
        if (enrollment.status === "cancelled") {
            await pool.query<ResultSetHeader>(
                `UPDATE enrollments
                 SET status = 'active',
                     enrollment_date = CURRENT_TIMESTAMP
                 WHERE enrollment_id = ?`,
                [enrollment.enrollment_id]
            );

            return {
                message: "Course enrollment reactivated successfully."
            };
        }

        throw new Error("You are already enrolled in this course.");
    }

    // 5. Create a new enrollment.
    await pool.query<ResultSetHeader>(
        `INSERT INTO enrollments (student_id, course_id)
         VALUES (?, ?)`,
        [studentId, courseId]
    );

    return {
        message: "Course enrollment successful."
    };
};

// Unenroll a student from a course.
export const unenrollStudentFromCourse = async (
    studentId: number,
    courseId: number
) => {
    // 1. Find the student's enrollment.
    const [enrollmentRows] = await pool.query<RowDataPacket[]>(
        `SELECT enrollment_id, status
         FROM enrollments
         WHERE student_id = ?
         AND course_id = ?
         LIMIT 1`,
        [studentId, courseId]
    );

    const enrollment = enrollmentRows[0];

    if (!enrollment) {
        throw new Error("You are not enrolled in this course.");
    }

    // 2. Check whether already cancelled.
    if (enrollment.status === "cancelled") {
        throw new Error("You have already unenrolled from this course.");
    }

    // 3. Preserve completed courses and their academic records.
    if (enrollment.status === "completed") {
        throw new Error("You cannot unenroll from a completed course.");
    }

    // 4. Change enrollment status to cancelled.
    await pool.query<ResultSetHeader>(
        `UPDATE enrollments
         SET status = 'cancelled'
         WHERE enrollment_id = ?
         AND student_id = ?`,
        [enrollment.enrollment_id, studentId]
    );

    return {
        message: "You have successfully unenrolled from this course."
    };
};
