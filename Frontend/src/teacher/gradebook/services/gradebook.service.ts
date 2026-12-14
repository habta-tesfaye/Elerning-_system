
import api from "../../../services/api";

// Course information
export interface GradebookCourse {
    course_id: number;
    course_code: string;
    course_title: string;
}

// Individual student gradebook information

export interface GradebookStudent {
    student_id: number;
    student_email: string;

    total_assignments: number;
    graded_assignments: number;
    assignment_marks: string;
    assignment_total_marks: string;

    total_exams: number;
    graded_exams: number;
    exam_marks: string;
    exam_total_marks: string;

    grade_id: number | null;
    final_total_marks: string;
    final_marks: string;
    grade_letter: string | null;
    feedback: string | null;
}


// Complete gradebook response
export interface GradebookData {
    course: GradebookCourse;
    total_students: number;
    students: GradebookStudent[];
}

// Backend response structure
interface GradebookResponse {
    success: boolean;
    message: string;
    data: GradebookData;
}

// Get gradebook for a course
export const getTeacherGradebook = async (
    courseId: number
): Promise<GradebookData> => {
    const response = await api.get<GradebookResponse>(
        `/teacher/gradebook/course/${courseId}`
    );

    return response.data.data;
};
