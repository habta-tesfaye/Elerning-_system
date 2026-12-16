
import pool from "../../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

// Supported question types
export type QuestionType =
    | "multiple_choice"
    | "true_false"
    | "short_answer"
    | "essay";

// Supported attachment types
export type AttachmentType = "pdf" | "image" | "url";

// Supported review statuses
export type ReviewStatus =
    | "pending"
    | "approved"
    | "rejected";

// Question data received from the frontend
export interface QuestionInput {
    question_text: string;
    question_type: QuestionType;
    options?: string[] | null;
    correct_answer?: string | null;
    review_status?: ReviewStatus;
    attachment_url?: string | null;
    attachment_type?: AttachmentType | null;
    marks: number;
    question_order?: number;
}

// Database question structure
interface QuestionRow extends RowDataPacket {
    question_id: number;
    exam_id: number;
    question_text: string;
    question_type: QuestionType;
    options: string[] | null;
    correct_answer: string | null;
    review_status: ReviewStatus;
    attachment_url: string | null;
    attachment_type: AttachmentType | null;
    marks: number;
    question_order: number;
    created_at: Date;
}

// Validate question type
function isValidQuestionType(
    type: string
): type is QuestionType {
    return [
        "multiple_choice",
        "true_false",
        "short_answer",
        "essay"
    ].includes(type);
}

// Validate attachment type
function isValidAttachmentType(
    type: string
): type is AttachmentType {
    return ["pdf", "image", "url"].includes(type);
}

// Check whether exam belongs to this teacher
export async function checkExamOwnership(
    teacherId: number,
    examId: number
): Promise<boolean> {
    const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT exam_id
         FROM exams
         WHERE exam_id = ? AND teacher_id = ?`,
        [examId, teacherId]
    );

    return rows.length > 0;
}

// Validate question information
function validateQuestion(data: QuestionInput): void {
    if (
        typeof data.question_text !== "string" ||
        !data.question_text.trim()
    ) {
        throw new Error("Question text is required");
    }

    if (!isValidQuestionType(data.question_type)) {
        throw new Error("Invalid question type");
    }

    if (
        !Number.isFinite(Number(data.marks)) ||
        Number(data.marks) <= 0
    ) {
        throw new Error("Question marks must be greater than zero");
    }

    if (
        data.question_order !== undefined &&
        (
            !Number.isInteger(Number(data.question_order)) ||
            Number(data.question_order) <= 0
        )
    ) {
        throw new Error("Question order must be a positive integer");
    }

    if (
        data.review_status !== undefined &&
        !["pending", "approved", "rejected"].includes(
            data.review_status
        )
    ) {
        throw new Error("Invalid review status");
    }

    if (data.question_type === "multiple_choice") {
        if (
            !Array.isArray(data.options) ||
            data.options.length < 2 ||
            data.options.some(
                option =>
                    typeof option !== "string" ||
                    !option.trim()
            )
        ) {
            throw new Error(
                "Multiple choice questions require at least two valid options"
            );
        }

        if (
            typeof data.correct_answer !== "string" ||
            !data.options.includes(data.correct_answer)
        ) {
            throw new Error(
                "Correct answer must match one of the question options"
            );
        }
    }

    if (data.question_type === "true_false") {
        if (
            data.correct_answer !== "True" &&
            data.correct_answer !== "False"
        ) {
            throw new Error(
                "True/False questions require True or False as the correct answer"
            );
        }
    }

    if (
        data.question_type === "short_answer" &&
        (
            typeof data.correct_answer !== "string" ||
            !data.correct_answer.trim()
        )
    ) {
        throw new Error(
            "Short answer questions require a correct answer"
        );
    }

    if (
        data.attachment_type !== undefined &&
        data.attachment_type !== null &&
        !isValidAttachmentType(data.attachment_type)
    ) {
        throw new Error("Invalid attachment type");
    }

    if (
        data.attachment_url !== undefined &&
        data.attachment_url !== null &&
        typeof data.attachment_url !== "string"
    ) {
        throw new Error("Invalid attachment URL");
    }

    if (
        data.attachment_type &&
        !data.attachment_url
    ) {
        throw new Error("Attachment URL is required");
    }
}

// Create a question
export async function createQuestion(
    teacherId: number,
    examId: number,
    data: QuestionInput
) {
    const ownsExam = await checkExamOwnership(
        teacherId,
        examId
    );

    if (!ownsExam) {
        throw new Error("Exam not found or does not belong to you");
    }

    validateQuestion(data);

    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO questions (
            exam_id,
            question_text,
            question_type,
            options,
            correct_answer,
            review_status,
            attachment_url,
            attachment_type,
            marks,
            question_order
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            examId,
            data.question_text.trim(),
            data.question_type,
            data.options ? JSON.stringify(data.options) : null,
            data.correct_answer ?? null,
            data.review_status ?? "approved",
            data.attachment_url ?? null,
            data.attachment_type ?? null,
            Number(data.marks),
            data.question_order ?? 1
        ]
    );

    return getQuestionById(
        teacherId,
        examId,
        result.insertId
    );
}

// Get all questions for an exam
export async function getExamQuestions(
    teacherId: number,
    examId: number
) {
    const ownsExam = await checkExamOwnership(
        teacherId,
        examId
    );

    if (!ownsExam) {
        throw new Error("Exam not found or does not belong to you");
    }

    const [rows] = await pool.execute<QuestionRow[]>(
        `SELECT
            question_id,
            exam_id,
            question_text,
            question_type,
            options,
            correct_answer,
            review_status,
            attachment_url,
            attachment_type,
            marks,
            question_order,
            created_at
         FROM questions
         WHERE exam_id = ?
         ORDER BY question_order ASC, question_id ASC`,
        [examId]
    );

    return rows;
}

// Get one question
export async function getQuestionById(
    teacherId: number,
    examId: number,
    questionId: number
) {
    const [rows] = await pool.execute<QuestionRow[]>(
        `SELECT q.*
         FROM questions q
         INNER JOIN exams e
            ON q.exam_id = e.exam_id
         WHERE q.question_id = ?
           AND q.exam_id = ?
           AND e.teacher_id = ?`,
        [questionId, examId, teacherId]
    );

    const question = rows[0];

    if (!question) {
        throw new Error("Question not found");
    }

    return question;
}

// Update a question
export async function updateQuestion(
    teacherId: number,
    examId: number,
    questionId: number,
    data: QuestionInput
) {
    await getQuestionById(
        teacherId,
        examId,
        questionId
    );

    validateQuestion(data);

    await pool.execute<ResultSetHeader>(
        `UPDATE questions
         SET
            question_text = ?,
            question_type = ?,
            options = ?,
            correct_answer = ?,
            attachment_url = ?,
            attachment_type = ?,
            marks = ?,
            question_order = ?
         WHERE question_id = ?
           AND exam_id = ?`,
        [
            data.question_text.trim(),
            data.question_type,
            data.options ? JSON.stringify(data.options) : null,
            data.correct_answer ?? null,
            data.attachment_url ?? null,
            data.attachment_type ?? null,
            Number(data.marks),
            data.question_order ?? 1,
            questionId,
            examId
        ]
    );

    return getQuestionById(
        teacherId,
        examId,
        questionId
    );
}

// Approve or reject an extracted question
export async function updateQuestionReviewStatus(
    teacherId: number,
    examId: number,
    questionId: number,
    reviewStatus: "approved" | "rejected"
) {
    await getQuestionById(
        teacherId,
        examId,
        questionId
    );

    if (
        reviewStatus !== "approved" &&
        reviewStatus !== "rejected"
    ) {
        throw new Error("Invalid question review status");
    }

    await pool.execute<ResultSetHeader>(
        `UPDATE questions
         SET review_status = ?
         WHERE question_id = ?
           AND exam_id = ?`,
        [
            reviewStatus,
            questionId,
            examId
        ]
    );

    return getQuestionById(
        teacherId,
        examId,
        questionId
    );
}

// Delete a question
export async function deleteQuestion(
    teacherId: number,
    examId: number,
    questionId: number
) {
    await getQuestionById(
        teacherId,
        examId,
        questionId
    );

    const [result] = await pool.execute<ResultSetHeader>(
        `DELETE FROM questions
         WHERE question_id = ? AND exam_id = ?`,
        [questionId, examId]
    );

    if (result.affectedRows === 0) {
        throw new Error("Question could not be deleted");
    }

    return {
        question_id: questionId,
        message: "Question deleted successfully"
    };
}
