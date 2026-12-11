
import pool from "../../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

// Submission database structure
interface SubmissionRow extends RowDataPacket {
    submission_id: number;
    assignment_id: number;
    student_id: number;
    answer_text: string | null;
    file_url: string | null;
    submitted_at: Date;
    marks_obtained: number | null;
    teacher_feedback: string | null;
    status: "submitted" | "late" | "graded" | "resubmission";
}

// Get all submissions belonging to a teacher's assignment
export async function getAssignmentSubmissions(
    teacherId: number,
    assignmentId: number
) {
    const [assignments] = await pool.execute<RowDataPacket[]>(
        `SELECT assignment_id
         FROM assignments
         WHERE assignment_id = ? AND teacher_id = ?`,
        [assignmentId, teacherId]
    );

    if (assignments.length === 0) {
        throw new Error("Assignment not found");
    }

    const [submissions] = await pool.execute<SubmissionRow[]>(
        `SELECT *
         FROM submissions
         WHERE assignment_id = ?
         ORDER BY submitted_at DESC`,
        [assignmentId]
    );

    return submissions;
}

// Get one student submission
export async function getSubmissionById(
    teacherId: number,
    submissionId: number
) {
    const [rows] = await pool.execute<SubmissionRow[]>(
        `SELECT s.*
         FROM submissions s
         INNER JOIN assignments a
             ON s.assignment_id = a.assignment_id
         WHERE s.submission_id = ?
           AND a.teacher_id = ?`,
        [submissionId, teacherId]
    );

    return rows[0] ?? null;
}

// Grade student submission
export async function gradeSubmission(
    teacherId: number,
    submissionId: number,
    marksObtained: number,
    teacherFeedback: string
) {
    const submission = await getSubmissionById(
        teacherId,
        submissionId
    );

    if (!submission) {
        throw new Error("Submission not found");
    }

    // Check that marks do not exceed assignment total marks.
    const [assignments] = await pool.execute<RowDataPacket[]>(
        `SELECT total_marks
         FROM assignments
         WHERE assignment_id = ? AND teacher_id = ?`,
        [submission.assignment_id, teacherId]
    );

    if (assignments.length === 0) {
        throw new Error("Assignment not found");
    }

    const assignment = assignments[0];

if (!assignment) {
    throw new Error("Assignment not found");
}

const totalMarks = Number(assignment.total_marks);

    if (
        !Number.isFinite(marksObtained) ||
        marksObtained < 0 ||
        marksObtained > totalMarks
    ) {
        throw new Error(
            `Marks must be between 0 and ${totalMarks}`
        );
    }

    await pool.execute<ResultSetHeader>(
        `UPDATE submissions
         SET marks_obtained = ?,
             teacher_feedback = ?,
             status = 'graded'
         WHERE submission_id = ?`,
        [
            marksObtained,
            teacherFeedback,
            submissionId
        ]
    );

    return getSubmissionById(teacherId, submissionId);
}
