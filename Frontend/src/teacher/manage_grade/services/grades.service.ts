
import api from "../../../services/api";

export interface GradeStudent {
    student_id: number;
    student_email: string;
    grade_id: number | null;
    total_marks: number;
    marks_obtained: number | null;
    grade_letter: string | null;
    feedback: string | null;
}

export interface GradeStudentsResponse {
    course_id: number;
    students: GradeStudent[];
}

export interface GradeInput {
    student_id: number;
    course_id: number;
    total_marks: number;
    marks_obtained: number;
    feedback?: string;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

// Get students and their grades for a course
export const getCourseStudentsGrades = async (
    courseId: number
): Promise<GradeStudentsResponse> => {
    const response = await api.get<ApiResponse<GradeStudentsResponse>>(
        `/teacher/grades/course/${courseId}/students`
    );

    return response.data.data;
};

// Create or update a student grade
export const saveStudentGrade = async (
    gradeData: GradeInput
) => {
    const response = await api.post<ApiResponse<unknown>>(
        "/teacher/grades",
        gradeData
    );

    return response.data;
};
