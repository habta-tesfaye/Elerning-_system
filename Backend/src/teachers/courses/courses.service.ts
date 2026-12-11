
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
    status: CourseStatus;
    created_at: Date;
    updated_at: Date;
}

export const createCourse = async (
    teacherId: number,
    data: CourseData
) => {
    if (!data.course_code?.trim() || !data.course_title?.trim()) {
        throw new Error("Course code and course title are required");
    }

    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO courses
        (teacher_id, course_code, course_title, description,
         category, credit_hours, course_image)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            teacherId,
            data.course_code.trim(),
            data.course_title.trim(),
            data.description ?? null,
            data.category ?? null,
            data.credit_hours ?? 0,
            data.course_image ?? null
        ]
    );

    return getCourseById(teacherId, result.insertId);
};

export const getAllCourses = async (teacherId: number) => {
    const [rows] = await pool.execute<Course[]>(
        `SELECT * FROM courses
         WHERE teacher_id = ?
         ORDER BY created_at DESC`,
        [teacherId]
    );

    return rows;
};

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

    await pool.execute<ResultSetHeader>(
        `UPDATE courses
         SET course_code = ?,
             course_title = ?,
             description = ?,
             category = ?,
             credit_hours = ?,
             course_image = ?
         WHERE course_id = ? AND teacher_id = ?`,
        [
            data.course_code.trim(),
            data.course_title.trim(),
            data.description ?? null,
            data.category ?? null,
            data.credit_hours ?? 0,
            data.course_image ?? null,
            courseId,
            teacherId
        ]
    );

    return getCourseById(teacherId, courseId);
};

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
