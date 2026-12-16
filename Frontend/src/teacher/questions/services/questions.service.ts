
import api from "../../../services/api";

/* =====================================================
   QUESTION TYPES
===================================================== */

export type QuestionType =
    | "multiple_choice"
    | "true_false"
    | "short_answer"
    | "essay";

export type AttachmentType =
    | "pdf"
    | "image"
    | "url";

export interface ExamQuestion {
    question_id: number;
    exam_id: number;
    question_text: string;
    question_type: QuestionType;
    options: string[] | null;
    correct_answer: string | null;
    attachment_url: string | null;
    attachment_type: AttachmentType | null;
    marks: number;
    question_order: number;
    created_at?: string;
}

/* =====================================================
   QUESTION INPUT
===================================================== */

export interface QuestionInput {
    question_text: string;
    question_type: QuestionType;
    options?: string[] | null;
    correct_answer?: string | null;
    attachment_url?: string | null;
    attachment_type?: AttachmentType | null;
    marks: number;
    question_order: number;
}

/* =====================================================
   API RESPONSE TYPES
===================================================== */

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

interface QuestionListResponse extends ApiResponse<ExamQuestion[]> {
    total: number;
}

interface UploadResponse
    extends ApiResponse<QuestionAttachment> {
    message: string;
}

export interface QuestionAttachment {
    attachment_url: string;
    attachment_type: "pdf" | "image";
    original_name: string;
    size: number;
}

/* =====================================================
   ERROR HANDLING
===================================================== */

/**
 * Extracts a useful error message from an Axios API error.
 * This allows components to show backend validation messages.
 */
export const getQuestionServiceError = (
    error: unknown,
    fallback = "Something went wrong. Please try again."
): string => {
    if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
    ) {
        const response = (
            error as {
                response?: {
                    data?: {
                        message?: string;
                        error?: string;
                    };
                };
            }
        ).response;

        const message =
            response?.data?.message ||
            response?.data?.error;

        if (typeof message === "string" && message.trim()) {
            return message;
        }
    }

    if (error instanceof Error && error.message) {
        return error.message;
    }

    return fallback;
};

/* =====================================================
   REQUEST DATA PREPARATION
===================================================== */

/**
 * Prepares question data consistently before sending it
 * to the Express backend.
 */
const prepareQuestionData = (
    questionData: QuestionInput
): QuestionInput => {
    const questionType = questionData.question_type;

    return {
        question_text: questionData.question_text.trim(),

        question_type: questionType,

        options:
            questionType === "multiple_choice"
                ? (questionData.options ?? [])
                    .map((option) => option.trim())
                    .filter(Boolean)
                : null,

        correct_answer:
            questionType === "essay"
                ? null
                : questionData.correct_answer?.trim() || null,

        attachment_url:
            questionData.attachment_url?.trim() || null,

        attachment_type:
            questionData.attachment_url?.trim()
                ? questionData.attachment_type ?? null
                : null,

        marks: Number(questionData.marks),

        question_order: Number(questionData.question_order)
    };
};

/**
 * Basic validation before sending a request.
 */
const validateQuestionData = (
    questionData: QuestionInput
): void => {
    if (!questionData.question_text.trim()) {
        throw new Error("Question text is required.");
    }

    if (
        !Number.isFinite(questionData.marks) ||
        questionData.marks <= 0
    ) {
        throw new Error("Question marks must be greater than zero.");
    }

    if (
        !Number.isInteger(questionData.question_order) ||
        questionData.question_order < 1
    ) {
        throw new Error("Question order must be a positive whole number.");
    }

    if (questionData.question_type === "multiple_choice") {
        const options = (questionData.options ?? [])
            .map((option) => option.trim())
            .filter(Boolean);

        if (options.length < 2) {
            throw new Error(
                "Multiple choice requires at least two options."
            );
        }

        if (new Set(options).size !== options.length) {
            throw new Error(
                "Multiple choice options must not contain duplicates."
            );
        }

        const correctAnswer =
            questionData.correct_answer?.trim();

        if (!correctAnswer || !options.includes(correctAnswer)) {
            throw new Error(
                "The correct answer must match one of the options."
            );
        }
    }

    if (
        questionData.question_type === "true_false" &&
        questionData.correct_answer !== "True" &&
        questionData.correct_answer !== "False"
    ) {
        throw new Error(
            "True/False questions require True or False as the correct answer."
        );
    }

    if (
        questionData.question_type === "short_answer" &&
        !questionData.correct_answer?.trim()
    ) {
        throw new Error(
            "An expected answer is required for short-answer questions."
        );
    }
};

/* =====================================================
   GET ALL QUESTIONS
   GET /api/teacher/exams/questions/:examId
===================================================== */

export const getExamQuestions = async (
    examId: number
): Promise<ExamQuestion[]> => {
    if (!Number.isInteger(examId) || examId <= 0) {
        throw new Error("Invalid exam ID.");
    }

    const response = await api.get<QuestionListResponse>(
        `/teacher/exams/questions/${examId}`
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message || "Could not load exam questions."
        );
    }

    return response.data.data;
};

/* =====================================================
   CREATE QUESTION
   POST /api/teacher/exams/questions/:examId
===================================================== */

export const createExamQuestion = async (
    examId: number,
    questionData: QuestionInput
): Promise<ExamQuestion> => {
    if (!Number.isInteger(examId) || examId <= 0) {
        throw new Error("Invalid exam ID.");
    }

    validateQuestionData(questionData);

    const payload = prepareQuestionData(questionData);

    const response = await api.post<ApiResponse<ExamQuestion>>(
        `/teacher/exams/questions/${examId}`,
        payload
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message || "Could not create the question."
        );
    }

    return response.data.data;
};

/* =====================================================
   UPDATE QUESTION
   PUT /api/teacher/exams/questions/:examId/:questionId
===================================================== */

export const updateExamQuestion = async (
    examId: number,
    questionId: number,
    questionData: QuestionInput
): Promise<ExamQuestion> => {
    if (!Number.isInteger(examId) || examId <= 0) {
        throw new Error("Invalid exam ID.");
    }

    if (!Number.isInteger(questionId) || questionId <= 0) {
        throw new Error("Invalid question ID.");
    }

    validateQuestionData(questionData);

    const payload = prepareQuestionData(questionData);

    const response = await api.put<ApiResponse<ExamQuestion>>(
        `/teacher/exams/questions/${examId}/${questionId}`,
        payload
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message || "Could not update the question."
        );
    }

    return response.data.data;
};

/* =====================================================
   DELETE QUESTION
   DELETE /api/teacher/exams/questions/:examId/:questionId
===================================================== */

export const deleteExamQuestion = async (
    examId: number,
    questionId: number
): Promise<void> => {
    if (!Number.isInteger(examId) || examId <= 0) {
        throw new Error("Invalid exam ID.");
    }

    if (!Number.isInteger(questionId) || questionId <= 0) {
        throw new Error("Invalid question ID.");
    }

    await api.delete(
        `/teacher/exams/questions/${examId}/${questionId}`
    );
};

/* =====================================================
   UPLOAD QUESTION ATTACHMENT
   POST /api/teacher/exams/questions/upload/:examId
===================================================== */

export const uploadQuestionAttachment = async (
    examId: number,
    file: File
): Promise<QuestionAttachment> => {
    if (!Number.isInteger(examId) || examId <= 0) {
        throw new Error("Invalid exam ID.");
    }

    if (!file) {
        throw new Error("Please select a file to upload.");
    }

    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    const maximumFileSize = 10 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
        throw new Error(
            "Only PDF, JPEG, PNG, and WEBP files are allowed."
        );
    }

    if (file.size > maximumFileSize) {
        throw new Error(
            "The attachment must not exceed 10 MB."
        );
    }

    const formData = new FormData();

    // Must match the Multer field name in your backend.
    formData.append("attachment", file);

    const response = await api.post<UploadResponse>(
        `/teacher/exams/questions/upload/${examId}`,
        formData
    );

    if (!response.data.success) {
        throw new Error(
            response.data.message || "Could not upload the attachment."
        );
    }

    return response.data.data;
};
