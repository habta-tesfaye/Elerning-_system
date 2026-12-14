
import api from "../../../services/api";

export type QuestionType =
    | "multiple_choice"
    | "true_false"
    | "short_answer"
    | "essay";

export type AttachmentType = "pdf" | "image" | "url";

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

interface QuestionListResponse {
    success: boolean;
    total: number;
    data: ExamQuestion[];
}

interface SingleQuestionResponse {
    success: boolean;
    message?: string;
    data: ExamQuestion;
}

interface UploadResponse {
    success: boolean;
    message: string;
    data: {
        attachment_url: string;
        attachment_type: "pdf" | "image";
        original_name: string;
        size: number;
    };
}

// Get all questions for an exam
export const getExamQuestions = async (
    examId: number
): Promise<ExamQuestion[]> => {
    const response = await api.get<QuestionListResponse>(
        `/teacher/exams/questions/${examId}`
    );

    return response.data.data;
};

// Create question
export const createExamQuestion = async (
    examId: number,
    questionData: QuestionInput
): Promise<ExamQuestion> => {
    const response = await api.post<SingleQuestionResponse>(
        `/teacher/exams/questions/${examId}`,
        questionData
    );

    return response.data.data;
};

// Update question
export const updateExamQuestion = async (
    examId: number,
    questionId: number,
    questionData: QuestionInput
): Promise<ExamQuestion> => {
    const response = await api.put<SingleQuestionResponse>(
        `/teacher/exams/questions/${examId}/${questionId}`,
        questionData
    );

    return response.data.data;
};

// Delete question
export const deleteExamQuestion = async (
    examId: number,
    questionId: number
): Promise<void> => {
    await api.delete(
        `/teacher/exams/questions/${examId}/${questionId}`
    );
};

// Upload PDF or image attachment
export const uploadQuestionAttachment = async (
    examId: number,
    file: File
): Promise<UploadResponse["data"]> => {
    const formData = new FormData();

    formData.append("attachment", file);

    const response = await api.post<UploadResponse>(
        `/teacher/exams/questions/upload/${examId}`,
        formData
    );

    return response.data.data;
};
