
import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

// Lesson input data
interface TeacherLessonInput {
    course_id: number;
    lesson_title: string;
    lesson_description?: string | null;
    content?: string | null;
    video_url?: string | null;
    file_url?: string | null;
    lesson_order?: number;
}

// Get all lessons belonging to the logged-in teacher.
export const getTeacherLessons = async (teacherId: number) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            l.lesson_id,
            l.course_id,
            l.lesson_title,
            l.lesson_description,
            l.content,
            l.video_url,
            l.file_url,
            l.lesson_order,
            l.created_at,
            l.updated_at,
            c.course_code,
            c.course_title
        FROM lessons l
        INNER JOIN courses c
            ON l.course_id = c.course_id
        WHERE c.teacher_id = ?
        ORDER BY c.course_title ASC, l.lesson_order ASC`,
        [teacherId]
    );

    return rows;
};

// Get lessons belonging to one teacher's course.
export const getTeacherLessonsByCourse = async (
    teacherId: number,
    courseId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            l.*,
            c.course_code,
            c.course_title
        FROM lessons l
        INNER JOIN courses c
            ON l.course_id = c.course_id
        WHERE c.teacher_id = ?
          AND c.course_id = ?
        ORDER BY l.lesson_order ASC`,
        [teacherId, courseId]
    );

    return rows;
};

// Get one lesson belonging to the teacher.
export const getTeacherLessonById = async (
    teacherId: number,
    lessonId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            l.*,
            c.course_code,
            c.course_title
        FROM lessons l
        INNER JOIN courses c
            ON l.course_id = c.course_id
        WHERE c.teacher_id = ?
          AND l.lesson_id = ?
        LIMIT 1`,
        [teacherId, lessonId]
    );

    return rows[0] ?? null;
};

// Create a lesson inside the teacher's own course.
export const createTeacherLesson = async (
    teacherId: number,
    lessonData: TeacherLessonInput
) => {
    const [courses] = await pool.query<RowDataPacket[]>(
        `SELECT course_id
         FROM courses
         WHERE course_id = ?
           AND teacher_id = ?
         LIMIT 1`,
        [lessonData.course_id, teacherId]
    );

    if (!courses[0]) {
        throw new Error("Course not found or you do not own this course.");
    }

    const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO lessons (
            course_id,
            lesson_title,
            lesson_description,
            content,
            video_url,
            file_url,
            lesson_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            lessonData.course_id,
            lessonData.lesson_title,
            lessonData.lesson_description ?? null,
            lessonData.content ?? null,
            lessonData.video_url ?? null,
            lessonData.file_url ?? null,
            lessonData.lesson_order ?? 1
        ]
    );

    return {
        lesson_id: result.insertId,
        ...lessonData
    };
};

// Update a lesson belonging to the teacher.
export const updateTeacherLesson = async (
    teacherId: number,
    lessonId: number,
    lessonData: Partial<TeacherLessonInput>
) => {
    const lesson = await getTeacherLessonById(teacherId, lessonId);

    if (!lesson) {
        throw new Error("Lesson not found or you do not own this lesson.");
    }

    if (lessonData.course_id !== undefined) {
        const [courses] = await pool.query<RowDataPacket[]>(
            `SELECT course_id
             FROM courses
             WHERE course_id = ?
               AND teacher_id = ?
             LIMIT 1`,
            [lessonData.course_id, teacherId]
        );

        if (!courses[0]) {
            throw new Error("Course not found or you do not own this course.");
        }
    }

    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    const allowedFields = {
        course_id: lessonData.course_id,
        lesson_title: lessonData.lesson_title,
        lesson_description: lessonData.lesson_description,
        content: lessonData.content,
        video_url: lessonData.video_url,
        file_url: lessonData.file_url,
        lesson_order: lessonData.lesson_order
    };

    for (const [key, value] of Object.entries(allowedFields)) {
        if (value !== undefined) {
            fields.push(`${key} = ?`);
            values.push(value);
        }
    }

    if (fields.length === 0) {
        throw new Error("No lesson information provided for update.");
    }

    values.push(lessonId);

    await pool.query(
        `UPDATE lessons
         SET ${fields.join(", ")}
         WHERE lesson_id = ?`,
        values
    );

    return getTeacherLessonById(teacherId, lessonId);
};

// Delete a lesson belonging to the teacher.
export const deleteTeacherLesson = async (
    teacherId: number,
    lessonId: number
) => {
    const lesson = await getTeacherLessonById(teacherId, lessonId);

    if (!lesson) {
        throw new Error("Lesson not found or you do not own this lesson.");
    }

    await pool.query(
        `DELETE FROM lessons
         WHERE lesson_id = ?`,
        [lessonId]
    );

    return {
        message: "Lesson deleted successfully."
    };
};
