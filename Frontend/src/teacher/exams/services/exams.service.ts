
import api from "../../../services/api";

export type ExamStatus = "draft" | "published" | "closed";

export interface TeacherExam {
    exam_id: number;
    course_id: number;
    teacher_id: number;
    exam_title: string;
    description: string | null;
    total_marks: number;
    duration_minutes: number;
    start_time: string | null;
    end_time: string | null;
    status: ExamStatus;
    created_at?: string;
    updated_at?: string;
}

export interface ExamInput {
    course_id: number;
    exam_title: string;
    description?: string;
    total_marks: number;
    duration_minutes: number;
    start_time?: string | null;
    end_time?: string | null;
}

interface ExamListResponse {
    success: boolean;
    total: number;
    data: TeacherExam[];
}

interface SingleExamResponse {
    success: boolean;
    message?: string;
    data: TeacherExam;
}

// Get all teacher exams
export const getTeacherExams = async (): Promise<TeacherExam[]> => {
    const response = await api.get<ExamListResponse>("/teacher/exams");
    return response.data.data;
};

// Get one exam
export const getTeacherExamById = async (
    examId: number
): Promise<TeacherExam> => {
    const response = await api.get<SingleExamResponse>(
        `/teacher/exams/${examId}`
    );
    return response.data.data;
};

// Create exam
export const createTeacherExam = async (
    examData: ExamInput
): Promise<TeacherExam> => {
    const response = await api.post<SingleExamResponse>(
        "/teacher/exams",
        examData
    );
    return response.data.data;
};

// Update exam
export const updateTeacherExam = async (
    examId: number,
    examData: Partial<ExamInput>
): Promise<TeacherExam> => {
    const response = await api.put<SingleExamResponse>(
        `/teacher/exams/${examId}`,
        examData
    );
    return response.data.data;
};

// Change exam status
export const updateTeacherExamStatus = async (
    examId: number,
    status: ExamStatus
): Promise<TeacherExam> => {
    const response = await api.patch<SingleExamResponse>(
        `/teacher/exams/${examId}/status`,
        { status }
    );
    return response.data.data;
};

// Delete exam
export const deleteTeacherExam = async (
    examId: number
): Promise<void> => {
    await api.delete(`/teacher/exams/${examId}`);
};
