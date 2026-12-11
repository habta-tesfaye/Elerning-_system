import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

interface AssignmentSubmissionInput {
    answerText: string | null;
    fileUrl: string | null;
}

// Get published assignments from the student's enrolled courses.
export const getStudentAssignments = async (studentId: number) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            a.assignment_id,
            a.course_id,
            a.teacher_id,
            a.title,
            a.description,
            a.instructions,
            a.attachment_url,
            a.total_marks,
            a.due_date,
            a.status AS assignment_status,

            c.course_code,
            c.course_title,

            s.submission_id,
            s.answer_text,
            s.file_url,
            s.submitted_at,
            s.marks_obtained,
            s.teacher_feedback,
            s.status AS submission_status

        FROM assignments a

        INNER JOIN courses c
            ON a.course_id = c.course_id

        INNER JOIN enrollments e
            ON c.course_id = e.course_id

        LEFT JOIN submissions s
            ON a.assignment_id = s.assignment_id
            AND s.student_id = e.student_id

        WHERE e.student_id = ?
        AND e.status IN ('active', 'completed')
        AND a.status = 'published'

        ORDER BY a.due_date ASC, a.assignment_id DESC`,
        [studentId]
    );

    return rows;
};

// Get details of one published assignment in an enrolled course.
export const getStudentAssignmentById = async (
    studentId: number,
    assignmentId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            a.assignment_id,
            a.course_id,
            a.teacher_id,
            a.title,
            a.description,
            a.instructions,
            a.attachment_url,
            a.total_marks,
            a.due_date,
            a.status AS assignment_status,

            c.course_code,
            c.course_title

        FROM assignments a

        INNER JOIN courses c
            ON a.course_id = c.course_id

        INNER JOIN enrollments e
            ON c.course_id = e.course_id

        WHERE e.student_id = ?
        AND a.assignment_id = ?
        AND e.status IN ('active', 'completed')
        AND a.status = 'published'

        LIMIT 1`,
        [studentId, assignmentId]
    );

    return rows[0] ?? null;
};

// Get the logged-in student's submission for one assignment.
export const getStudentAssignmentSubmission = async (
    studentId: number,
    assignmentId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            s.submission_id,
            s.assignment_id,
            s.student_id,
            s.answer_text,
            s.file_url,
            s.submitted_at,
            s.marks_obtained,
            s.teacher_feedback,
            s.status AS submission_status,

            a.title AS assignment_title,
            a.total_marks,
            a.due_date

        FROM submissions s

        INNER JOIN assignments a
            ON s.assignment_id = a.assignment_id

        INNER JOIN enrollments e
            ON a.course_id = e.course_id

        WHERE s.student_id = ?
        AND s.assignment_id = ?
        AND e.student_id = ?
        AND e.status IN ('active', 'completed')

        LIMIT 1`,
        [studentId, assignmentId, studentId]
    );

    return rows[0] ?? null;
};

// Submit an assignment or resubmit when the teacher requests it.
export const submitStudentAssignment = async (
    studentId: number,
    assignmentId: number,
    input: AssignmentSubmissionInput
) => {
    // Confirm that the assignment is published and the student is enrolled.
    const [assignmentRows] = await pool.query<RowDataPacket[]>(
        `SELECT
            a.assignment_id,
            a.due_date
        FROM assignments a
        INNER JOIN enrollments e
            ON a.course_id = e.course_id
        WHERE a.assignment_id = ?
        AND e.student_id = ?
        AND e.status IN ('active', 'completed')
        AND a.status = 'published'
        LIMIT 1`,
        [assignmentId, studentId]
    );

    const assignment = assignmentRows[0];

    if (!assignment) {
        return {
            status: 404,
            message: "Assignment not found or you are not enrolled in its course"
        };
    }

    // Check whether the student has already submitted this assignment.
    const [submissionRows] = await pool.query<RowDataPacket[]>(
        `SELECT submission_id, status
        FROM submissions
        WHERE assignment_id = ?
        AND student_id = ?
        LIMIT 1`,
        [assignmentId, studentId]
    );

    const existingSubmission = submissionRows[0];

    // Resubmission is allowed only when the teacher requests it.
    if (
        existingSubmission &&
        existingSubmission.status !== "resubmission"
    ) {
        return {
            status: 409,
            message: "You have already submitted this assignment"
        };
    }

    const dueDate = assignment.due_date
        ? new Date(assignment.due_date).getTime()
        : null;

    const submissionStatus =
        dueDate !== null && Date.now() > dueDate
            ? "late"
            : "submitted";

    if (existingSubmission) {
        // Update the existing submission when resubmission is requested.
        await pool.query<ResultSetHeader>(
            `UPDATE submissions
            SET
                answer_text = ?,
                file_url = ?,
                submitted_at = NOW(),
                marks_obtained = NULL,
                teacher_feedback = NULL,
                status = ?
            WHERE submission_id = ?
            AND student_id = ?`,
            [
                input.answerText,
                input.fileUrl,
                submissionStatus,
                existingSubmission.submission_id,
                studentId
            ]
        );

        return {
            status: 200,
            message: "Assignment resubmitted successfully"
        };
    }

    // Create the first submission.
    await pool.query<ResultSetHeader>(
        `INSERT INTO submissions (
            assignment_id,
            student_id,
            answer_text,
            file_url,
            submitted_at,
            status
        )
        VALUES (?, ?, ?, ?, NOW(), ?)`,
        [
            assignmentId,
            studentId,
            input.answerText,
            input.fileUrl,
            submissionStatus
        ]
    );

    return {
        status: 201,
        message: "Assignment submitted successfully"
    };
};