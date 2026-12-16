
import api from "../../../services/api";

// ======================================================
// TYPES
// ======================================================

export type ExamStatus = "draft" | "published" | "closed";

export type ExamType = "online" | "pdf";

export interface TeacherExam {
    exam_id: number;
    course_id: number;
    teacher_id: number;

    exam_title: string;
    description: string | null;

    exam_type: ExamType;
    exam_file_url: string | null;

    total_marks: number;
    duration_minutes: number;

    start_time: string | null;
    end_time: string | null;

    status: ExamStatus;

    total_questions?: number;

    created_at?: string;
    updated_at?: string;
}

// Data required to create an exam
export interface ExamInput {
    course_id: number;
    exam_title: string;
    description?: string;

    exam_type: ExamType;

    total_marks: number;
    duration_minutes: number;

    start_time?: string | null;
    end_time?: string | null;
}

// Data required to upload a PDF exam
export interface PdfUploadResult {
    exam_id: number;
    exam_type: "pdf";
    exam_file_url: string;
    original_name?: string;
    size?: number;
}

// Standard API response
interface ApiResponse<T> {
    success: boolean;
    message?: string;
    total?: number;
    data: T;
}

// ======================================================
// GET ALL TEACHER EXAMS
// ======================================================

export const getTeacherExams = async (): Promise<TeacherExam[]> => {
    const response = await api.get<ApiResponse<TeacherExam[]>>(
        "/teacher/exams"
    );

    return response.data.data;
};

// ======================================================
// GET ONE EXAM BY ID
// ======================================================

export const getTeacherExamById = async (
    examId: number
): Promise<TeacherExam> => {
    const response = await api.get<ApiResponse<TeacherExam>>(
        `/teacher/exams/${examId}`
    );

    return response.data.data;
};

// ======================================================
// CREATE NEW EXAM
// ======================================================

export const createTeacherExam = async (
    examData: ExamInput
): Promise<TeacherExam> => {
    const response = await api.post<ApiResponse<TeacherExam>>(
        "/teacher/exams",
        examData
    );

    return response.data.data;
};

// ======================================================
// UPLOAD PDF EXAM
// ======================================================

export const uploadTeacherExamPdf = async (
    examId: number,
    file: File
): Promise<PdfUploadResult> => {
    const formData = new FormData();

    // Backend Multer field name must be "attachment"
    formData.append("attachment", file);

    const response = await api.post<ApiResponse<PdfUploadResult>>(
        `/teacher/exams/${examId}/pdf`,
        formData
    );

    return response.data.data;
};

// ======================================================
// CHANGE EXAM STATUS
// ======================================================

export const updateTeacherExamStatus = async (
    examId: number,
    status: ExamStatus
): Promise<TeacherExam> => {
    const response = await api.patch<ApiResponse<TeacherExam>>(
        `/teacher/exams/${examId}/status`,
        { status }
    );

    return response.data.data;
};

// ======================================================
// DELETE EXAM
// ======================================================

export const deleteTeacherExam = async (
    examId: number
): Promise<void> => {
    await api.delete(`/teacher/exams/${examId}`);
};

// ======================================================
// UPDATE EXAM
// ======================================================

// Kept for compatibility with existing components.
// Avoid updating exam_type or other core exam details
// after creation unless the backend supports safe updates.

export const updateTeacherExam = async (
    examId: number,
    examData: Partial<ExamInput>
): Promise<TeacherExam> => {
    const response = await api.put<ApiResponse<TeacherExam>>(
        `/teacher/exams/${examId}`,
        examData
    );

    return response.data.data;
};
