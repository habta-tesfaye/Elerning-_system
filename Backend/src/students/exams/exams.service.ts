
import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

interface ExamAnswers {
    [questionId: string]: string;
}

// Get published exams for courses in which the student is enrolled.
export const getStudentExams = async (studentId: number) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            ex.exam_id,
            ex.course_id,
            ex.exam_title,
            ex.description,
            ex.total_marks,
            ex.duration_minutes,
            ex.start_time,
            ex.end_time,
            ex.status AS exam_status,
            ex.exam_type,
            ex.exam_file_url,

            c.course_code,
            c.course_title,

            (
                SELECT COUNT(*)
                FROM questions q
                WHERE q.exam_id = ex.exam_id
            ) AS total_questions,

            (
                SELECT COUNT(*)
                FROM exam_attempts ea
                WHERE ea.exam_id = ex.exam_id
                AND ea.student_id = ?
            ) AS total_attempts,

            (
                SELECT MAX(ea.attempt_number)
                FROM exam_attempts ea
                WHERE ea.exam_id = ex.exam_id
                AND ea.student_id = ?
            ) AS latest_attempt_number,

            CASE
                WHEN (ex.start_time IS NULL OR ex.start_time <= NOW())
                AND (ex.end_time IS NULL OR ex.end_time >= NOW())
                THEN 1
                ELSE 0
            END AS is_available

        FROM exams ex

        INNER JOIN courses c
            ON ex.course_id = c.course_id

        INNER JOIN enrollments e
            ON c.course_id = e.course_id

        WHERE e.student_id = ?
        AND e.status IN ('active', 'completed')
        AND ex.status = 'published'

        ORDER BY ex.start_time ASC, ex.exam_id DESC`,
        [studentId, studentId, studentId]
    );

    return rows;
};

// Get one exam and its questions.
// Correct answers are deliberately excluded from the student response.
export const getStudentExamById = async (
    studentId: number,
    examId: number
) => {
    const [examRows] = await pool.query<RowDataPacket[]>(
        `SELECT
            ex.exam_id,
            ex.course_id,
            ex.exam_title,
            ex.description,
            ex.total_marks,
            ex.duration_minutes,
            ex.start_time,
            ex.end_time,
            ex.status AS exam_status,
            ex.exam_type,
            ex.exam_file_url,

            c.course_code,
            c.course_title

        FROM exams ex

        INNER JOIN courses c
            ON ex.course_id = c.course_id

        INNER JOIN enrollments e
            ON c.course_id = e.course_id

        WHERE ex.exam_id = ?
        AND e.student_id = ?
        AND e.status IN ('active', 'completed')
        AND ex.status = 'published'

        LIMIT 1`,
        [examId, studentId]
    );

    const exam = examRows[0];

    if (!exam) {
        return null;
    }

    const [questionRows] = await pool.query<RowDataPacket[]>(
        `SELECT
            question_id,
            question_text,
            question_type,
            options,
            marks,
            question_order

        FROM questions

        WHERE exam_id = ?

        ORDER BY question_order ASC, question_id ASC`,
        [examId]
    );

    return {
        ...exam,
        questions: questionRows
    };
};

// Start an exam attempt or resume an existing active attempt.
export const startStudentExam = async (
    studentId: number,
    examId: number
) => {
    const [examRows] = await pool.query<RowDataPacket[]>(
        `SELECT
            ex.exam_id,
            ex.duration_minutes,
            ex.start_time,
            ex.end_time

        FROM exams ex

        INNER JOIN enrollments e
            ON ex.course_id = e.course_id

        WHERE ex.exam_id = ?
        AND e.student_id = ?
        AND e.status IN ('active', 'completed')
        AND ex.status = 'published'

        LIMIT 1`,
        [examId, studentId]
    );

    const exam = examRows[0];

    if (!exam) {
        return {
            status: 404,
            message: "Exam not found or you are not enrolled in its course"
        };
    }

    const now = Date.now();

    if (
        exam.start_time &&
        now < new Date(exam.start_time).getTime()
    ) {
        return {
            status: 400,
            message: "This exam has not started yet"
        };
    }

    if (
        exam.end_time &&
        now > new Date(exam.end_time).getTime()
    ) {
        return {
            status: 400,
            message: "The exam schedule has ended"
        };
    }

    const [questionRows] = await pool.query<RowDataPacket[]>(
        `SELECT question_id
        FROM questions
        WHERE exam_id = ?`,
        [examId]
    );

    if (questionRows.length === 0) {
        return {
            status: 400,
            message: "This exam does not have any questions yet"
        };
    }

    // Resume an existing attempt instead of creating a duplicate.
    const [activeRows] = await pool.query<RowDataPacket[]>(
        `SELECT
            attempt_id,
            attempt_number,
            started_at

        FROM exam_attempts

        WHERE exam_id = ?
        AND student_id = ?
        AND status = 'in_progress'

        ORDER BY attempt_number DESC

        LIMIT 1`,
        [examId, studentId]
    );

    const activeAttempt = activeRows[0];

    if (activeAttempt) {
        return {
            status: 200,
            message: "Existing exam attempt resumed successfully",
            data: {
                attemptId: activeAttempt.attempt_id,
                attemptNumber: activeAttempt.attempt_number,
                startedAt: activeAttempt.started_at,
                durationMinutes: exam.duration_minutes,
                resumed: true
            }
        };
    }

    // Calculate the next attempt number.
    const [attemptRows] = await pool.query<RowDataPacket[]>(
        `SELECT COALESCE(MAX(attempt_number), 0) AS latestAttempt
        FROM exam_attempts
        WHERE exam_id = ?
        AND student_id = ?`,
        [examId, studentId]
    );

    const latestAttempt = attemptRows[0];

    if (!latestAttempt) {
        throw new Error("Unable to retrieve latest exam attempt");
    }

    const attemptNumber = Number(latestAttempt.latestAttempt) + 1;

    // Create a new attempt.
    const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO exam_attempts (
            exam_id,
            student_id,
            attempt_number,
            answers,
            status
        )
        VALUES (?, ?, ?, NULL, 'in_progress')`,
        [examId, studentId, attemptNumber]
    );

    return {
        status: 201,
        message: "Exam started successfully",
        data: {
            attemptId: result.insertId,
            attemptNumber,
            durationMinutes: exam.duration_minutes,
            resumed: false
        }
    };
};

// Submit answers and automatically grade objective questions.
export const submitStudentExam = async (
    studentId: number,
    attemptId: number,
    answers: ExamAnswers
) => {
    const [attemptRows] = await pool.query<RowDataPacket[]>(
        `SELECT
            ea.attempt_id,
            ea.exam_id,
            ea.started_at,
            ea.status,
            ex.duration_minutes,
            ex.end_time

        FROM exam_attempts ea

        INNER JOIN exams ex
            ON ea.exam_id = ex.exam_id

        WHERE ea.attempt_id = ?
        AND ea.student_id = ?

        LIMIT 1`,
        [attemptId, studentId]
    );

    const attempt = attemptRows[0];

    if (!attempt) {
        return {
            status: 404,
            message: "Exam attempt not found"
        };
    }

    if (attempt.status !== "in_progress") {
        return {
            status: 409,
            message: "This exam attempt has already been submitted"
        };
    }

    // Load the exam's correct answers on the server only.
    const [questionRows] = await pool.query<RowDataPacket[]>(
        `SELECT
            question_id,
            question_type,
            correct_answer,
            marks

        FROM questions

        WHERE exam_id = ?`,
        [attempt.exam_id]
    );

    if (questionRows.length === 0) {
        return {
            status: 400,
            message: "No questions were found for this exam"
        };
    }

    // Reject answers for questions that do not belong to this exam.
    const validQuestionIds = new Set(
        questionRows.map((question) => String(question.question_id))
    );

    for (const questionId of Object.keys(answers)) {
        if (!validQuestionIds.has(questionId)) {
            return {
                status: 400,
                message: `Question ${questionId} does not belong to this exam`
            };
        }
    }

    let objectiveMarks = 0;
    let hasShortAnswer = false;

    for (const question of questionRows) {
        const questionId = String(question.question_id);
        const studentAnswer = answers[questionId];

        if (question.question_type === "short_answer") {
            hasShortAnswer = true;
            continue;
        }

        if (typeof studentAnswer !== "string") {
            continue;
        }

        const correctAnswer = String(
            question.correct_answer ?? ""
        ).trim().toLowerCase();

        const submittedAnswer = studentAnswer.trim().toLowerCase();

        if (
            correctAnswer !== "" &&
            submittedAnswer === correctAnswer
        ) {
            objectiveMarks += Number(question.marks);
        }
    }

    const startedAt = new Date(attempt.started_at).getTime();

    const allowedDuration =
        Number(attempt.duration_minutes) * 60 * 1000;

    const timeExpired =
        Date.now() > startedAt + allowedDuration;

    const scheduleExpired =
        attempt.end_time &&
        Date.now() > new Date(attempt.end_time).getTime();

    // Save answers and objective marks.
    // Short-answer questions remain for teacher grading.
    const finalStatus = hasShortAnswer ? "submitted" : "graded";

    await pool.query<ResultSetHeader>(
        `UPDATE exam_attempts

        SET
            answers = ?,
            marks_obtained = ?,
            submitted_at = NOW(),
            status = ?

        WHERE attempt_id = ?
        AND student_id = ?
        AND status = 'in_progress'`,
        [
            JSON.stringify(answers),
            objectiveMarks,
            finalStatus,
            attemptId,
            studentId
        ]
    );

    return {
        status: 200,
        message: "Exam submitted successfully",
        data: {
            attemptId,
            objectiveMarks,
            requiresManualGrading: hasShortAnswer,
            timeExpired,
            scheduleExpired: Boolean(scheduleExpired),
            status: finalStatus
        }
    };
};

// View the logged-in student's own exam attempt.
export const getStudentExamAttempt = async (
    studentId: number,
    attemptId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            ea.attempt_id,
            ea.exam_id,
            ea.student_id,
            ea.attempt_number,
            ea.answers,
            ea.marks_obtained,
            ea.started_at,
            ea.submitted_at,
            ea.status,

            ex.exam_title,
            ex.total_marks,
            ex.duration_minutes

        FROM exam_attempts ea

        INNER JOIN exams ex
            ON ea.exam_id = ex.exam_id

        WHERE ea.attempt_id = ?
        AND ea.student_id = ?

        LIMIT 1`,
        [attemptId, studentId]
    );

    return rows[0] ?? null;
};
