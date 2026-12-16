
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
    total?: number;
    data: T;
}

export const getCourseStudentsGrades = async (
    courseId: number
): Promise<GradeStudentsResponse> => {
    const response = await api.get<
        ApiResponse<GradeStudent[] | GradeStudentsResponse>
    >(`/teacher/grades/course/${courseId}/students`);

    const data = response.data.data;

    if (Array.isArray(data)) {
        return {
            course_id: courseId,
            students: data
        };
    }

    return {
        course_id: data.course_id ?? courseId,
        students: data.students ?? []
    };
};

export const saveStudentGrade = async (
    gradeData: GradeInput
) => {
    const response = await api.post<ApiResponse<unknown>>(
        "/teacher/grades",
        gradeData
    );

    return response.data;
};
