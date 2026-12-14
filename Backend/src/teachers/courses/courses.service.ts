
import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

export type CourseStatus = "draft" | "published" | "archived";

export interface CourseData {
    course_code: string;
    course_title: string;
    description?: string | null;
    category?: string | null;
    credit_hours?: number;
    course_image?: string | null;
    duration_weeks?: number;
}

interface Course extends RowDataPacket {
    course_id: number;
    teacher_id: number;
    course_code: string;
    course_title: string;
    description: string | null;
    category: string | null;
    credit_hours: number;
    course_image: string | null;
    duration_weeks: number;
    status: CourseStatus;
    approval_status: "not_required" | "pending" | "approved" | "rejected";
    approval_feedback: string | null;
    approved_by: number | null;
    approved_at: Date | null;
    created_at: Date;
    updated_at: Date;
}

// GET ADMIN SYSTEM SETTING
const getLearningSetting = async (
    settingKey: string,
    defaultValue: string
): Promise<string> => {
    const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT setting_value
         FROM system_settings
         WHERE setting_key = ?`,
        [settingKey]
    );

    return rows[0]?.setting_value ?? defaultValue;
};

// CHECK COURSE APPROVAL REQUIREMENT
const isCourseApprovalRequired = async (): Promise<boolean> => {
    const setting = await getLearningSetting(
        "course_approval_required",
        "true"
    );

    return setting.toLowerCase() === "true";
};

// CREATE COURSE
export const createCourse = async (
    teacherId: number,
    data: CourseData
) => {
    if (!data.course_code?.trim() || !data.course_title?.trim()) {
        throw new Error("Course code and course title are required");
    }

    const requiresApproval = await isCourseApprovalRequired();

    // Get default course duration
    const defaultDuration = Number(
        await getLearningSetting("default_course_duration", "12")
    );

    const durationWeeks =
        data.duration_weeks ??
        (
            Number.isInteger(defaultDuration) &&
            defaultDuration >= 1 &&
            defaultDuration <= 52
                ? defaultDuration
                : 12
        );

    if (
        !Number.isInteger(durationWeeks) ||
        durationWeeks < 1 ||
        durationWeeks > 52
    ) {
        throw new Error("Course duration must be between 1 and 52 weeks");
    }

    const courseStatus: CourseStatus =
        requiresApproval ? "draft" : "published";

    const approvalStatus = requiresApproval
        ? "pending"
        : "approved";

    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO courses
        (
            teacher_id,
            course_code,
            course_title,
            description,
            category,
            credit_hours,
            course_image,
            duration_weeks,
            status,
            approval_status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            teacherId,
            data.course_code.trim(),
            data.course_title.trim(),
            data.description ?? null,
            data.category ?? null,
            data.credit_hours ?? 0,
            data.course_image ?? null,
            durationWeeks,
            courseStatus,
            approvalStatus
        ]
    );

    return getCourseById(teacherId, result.insertId);
};

// GET ALL COURSES
export const getAllCourses = async (teacherId: number) => {
    const [rows] = await pool.execute<Course[]>(
        `SELECT * FROM courses
         WHERE teacher_id = ?
         ORDER BY created_at DESC`,
        [teacherId]
    );

    return rows;
};

// GET COURSE BY ID
export const getCourseById = async (
    teacherId: number,
    courseId: number
) => {
    const [rows] = await pool.execute<Course[]>(
        `SELECT * FROM courses
         WHERE course_id = ? AND teacher_id = ?`,
        [courseId, teacherId]
    );

    return rows[0] ?? null;
};

// UPDATE COURSE
export const updateCourse = async (
    teacherId: number,
    courseId: number,
    data: CourseData
) => {
    const existingCourse = await getCourseById(teacherId, courseId);

    if (!existingCourse) {
        return null;
    }

    if (!data.course_code?.trim() || !data.course_title?.trim()) {
        throw new Error("Course code and course title are required");
    }

    const durationWeeks =
        data.duration_weeks ?? existingCourse.duration_weeks;

    if (
        !Number.isInteger(durationWeeks) ||
        durationWeeks < 1 ||
        durationWeeks > 52
    ) {
        throw new Error("Course duration must be between 1 and 52 weeks");
    }

    await pool.execute<ResultSetHeader>(
        `UPDATE courses
         SET course_code = ?,
             course_title = ?,
             description = ?,
             category = ?,
             credit_hours = ?,
             course_image = ?,
             duration_weeks = ?
         WHERE course_id = ? AND teacher_id = ?`,
        [
            data.course_code.trim(),
            data.course_title.trim(),
            data.description ?? null,
            data.category ?? null,
            data.credit_hours ?? 0,
            data.course_image ?? null,
            durationWeeks,
            courseId,
            teacherId
        ]
    );

    return getCourseById(teacherId, courseId);
};

// UPDATE COURSE STATUS
export const updateCourseStatus = async (
    teacherId: number,
    courseId: number,
    status: CourseStatus
) => {
    const allowedStatuses: CourseStatus[] = [
        "draft",
        "published",
        "archived"
    ];

    if (!allowedStatuses.includes(status)) {
        throw new Error("Invalid course status");
    }

    const existingCourse = await getCourseById(teacherId, courseId);

    if (!existingCourse) {
        return null;
    }

    const requiresApproval = await isCourseApprovalRequired();

    // Teacher wants to publish a course
    if (status === "published" && requiresApproval) {

        if (existingCourse.approval_status === "approved") {
            await pool.execute<ResultSetHeader>(
                `UPDATE courses
                 SET status = 'published'
                 WHERE course_id = ? AND teacher_id = ?`,
                [courseId, teacherId]
            );

            return getCourseById(teacherId, courseId);
        }

        if (existingCourse.approval_status === "pending") {
            throw new Error(
                "Course is already waiting for admin approval"
            );
        }

        await pool.execute<ResultSetHeader>(
            `UPDATE courses
             SET status = 'draft',
                 approval_status = 'pending',
                 approval_feedback = NULL,
                 approved_by = NULL,
                 approved_at = NULL
             WHERE course_id = ? AND teacher_id = ?`,
            [courseId, teacherId]
        );

        return getCourseById(teacherId, courseId);
    }

    // Admin has disabled approval.
    // Publish automatically and approve the course.
    if (status === "published" && !requiresApproval) {
        await pool.execute<ResultSetHeader>(
            `UPDATE courses
             SET status = 'published',
                 approval_status = 'approved',
                 approval_feedback = NULL
             WHERE course_id = ? AND teacher_id = ?`,
            [courseId, teacherId]
        );

        return getCourseById(teacherId, courseId);
    }

    // Draft or archived status
    const [result] = await pool.execute<ResultSetHeader>(
        `UPDATE courses
         SET status = ?
         WHERE course_id = ? AND teacher_id = ?`,
        [status, courseId, teacherId]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return getCourseById(teacherId, courseId);
};

// DELETE COURSE
export const deleteCourse = async (
    teacherId: number,
    courseId: number
) => {
    const [result] = await pool.execute<ResultSetHeader>(
        `DELETE FROM courses
         WHERE course_id = ? AND teacher_id = ?`,
        [courseId, teacherId]
    );

    return result.affectedRows > 0;
};
