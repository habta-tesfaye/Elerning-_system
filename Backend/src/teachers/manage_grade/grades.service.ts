
import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

interface GradeInput {
    student_id: number;
    course_id: number;
    total_marks: number;
    marks_obtained: number;
    feedback?: string | null;
}

// Automatically calculate letter grade from percentage
const calculateGradeLetter = (
    totalMarks: number,
    obtainedMarks: number
): string => {
    const percentage = (obtainedMarks / totalMarks) * 100;

    if (percentage >= 90) return "A";
    if (percentage >= 80) return "B";
    if (percentage >= 70) return "C";
    if (percentage >= 60) return "D";

    return "F";
};

export const getTeacherGrades = async (teacherId: number) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            g.*,
            u.email AS student_email,
            c.course_code,
            c.course_title
         FROM grades g
         INNER JOIN users u ON g.student_id = u.user_id
         INNER JOIN courses c ON g.course_id = c.course_id
         WHERE g.teacher_id = ?
         ORDER BY g.updated_at DESC`,
        [teacherId]
    );

    return rows;
};

export const getCourseStudents = async (
    teacherId: number,
    courseId: number
) => {
    const [courses] = await pool.query<RowDataPacket[]>(
        `SELECT course_id
         FROM courses
         WHERE course_id = ? AND teacher_id = ?`,
        [courseId, teacherId]
    );

    if (courses.length === 0) {
        throw new Error("Course not found or you do not own this course");
    }

    const [students] = await pool.query<RowDataPacket[]>(
        `SELECT
            u.user_id AS student_id,
            u.email,
            e.status AS enrollment_status,
            g.grade_id,
            g.total_marks,
            g.marks_obtained,
            g.grade_letter,
            g.feedback
         FROM enrollments e
         INNER JOIN users u ON e.student_id = u.user_id
         LEFT JOIN grades g
            ON g.student_id = e.student_id
            AND g.course_id = e.course_id
         WHERE e.course_id = ?
         AND e.status IN ('active', 'completed')
         ORDER BY u.email`,
        [courseId]
    );

    return students;
};

export const getGradeById = async (
    teacherId: number,
    gradeId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            g.*,
            u.email AS student_email,
            c.course_title,
            c.course_code
         FROM grades g
         INNER JOIN users u ON g.student_id = u.user_id
         INNER JOIN courses c ON g.course_id = c.course_id
         WHERE g.grade_id = ?
         AND g.teacher_id = ?`,
        [gradeId, teacherId]
    );

    if (rows.length === 0) {
        throw new Error("Grade not found");
    }

    return rows[0];
};

export const saveStudentGrade = async (
    teacherId: number,
    input: GradeInput
) => {
    const {
        student_id,
        course_id,
        total_marks,
        marks_obtained,
        feedback
    } = input;

    if (
        !Number.isInteger(student_id) ||
        !Number.isInteger(course_id) ||
        !Number.isFinite(total_marks) ||
        !Number.isFinite(marks_obtained) ||
        student_id <= 0 ||
        course_id <= 0 ||
        total_marks <= 0 ||
        marks_obtained < 0 ||
        marks_obtained > total_marks
    ) {
        throw new Error("Please provide valid grade information");
    }

    // Check that the teacher owns this course
    const [courses] = await pool.query<RowDataPacket[]>(
        `SELECT course_id
         FROM courses
         WHERE course_id = ? AND teacher_id = ?`,
        [course_id, teacherId]
    );

    if (courses.length === 0) {
        throw new Error("Course not found or you do not own this course");
    }

    // Check that the student is enrolled
    const [enrollments] = await pool.query<RowDataPacket[]>(
        `SELECT enrollment_id
         FROM enrollments
         WHERE student_id = ?
         AND course_id = ?
         AND status IN ('active', 'completed')`,
        [student_id, course_id]
    );

    if (enrollments.length === 0) {
        throw new Error("Student is not enrolled in this course");
    }

    // Calculate letter grade automatically
    const gradeLetter = calculateGradeLetter(
        total_marks,
        marks_obtained
    );

    // Save or update the student's grade
    const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO grades
            (student_id, course_id, teacher_id, total_marks,
             marks_obtained, grade_letter, feedback, graded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
            teacher_id = VALUES(teacher_id),
            total_marks = VALUES(total_marks),
            marks_obtained = VALUES(marks_obtained),
            grade_letter = VALUES(grade_letter),
            feedback = VALUES(feedback),
            graded_at = NOW()`,
        [
            student_id,
            course_id,
            teacherId,
            total_marks,
            marks_obtained,
            gradeLetter,
            feedback ?? null
        ]
    );

    return {
        grade_id: result.insertId || null,
        grade_letter: gradeLetter,
        message: "Student grade saved successfully"
    };
};
