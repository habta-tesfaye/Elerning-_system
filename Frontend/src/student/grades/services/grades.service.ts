
import api from "../../../services/api";

// Grade record returned by the backend
export interface StudentGrade {
    grade_id: number;
    student_id: number;
    course_id: number;
    teacher_id: number;
    course_code: string;
    course_title: string;
    total_marks: number | string;
    marks_obtained: number | string;
    grade_letter: string | null;
    feedback: string | null;
    graded_at: string;
    updated_at: string;
}

// API response for a list of grades
interface GradesApiResponse {
    success: boolean;
    message: string;
    data: StudentGrade[];
}

// API response for one grade
interface GradeApiResponse {
    success: boolean;
    message: string;
    data: StudentGrade;
}

// Validate a grade returned by the backend
const isValidGrade = (grade: StudentGrade): boolean => {
    return (
        Number.isInteger(Number(grade.grade_id)) &&
        Number(grade.grade_id) > 0 &&
        Number.isInteger(Number(grade.student_id)) &&
        Number(grade.student_id) > 0 &&
        Number.isInteger(Number(grade.course_id)) &&
        Number(grade.course_id) > 0 &&
        Number.isFinite(Number(grade.total_marks)) &&
        Number(grade.total_marks) > 0 &&
        Number.isFinite(Number(grade.marks_obtained)) &&
        Number(grade.marks_obtained) >= 0 &&
        Number(grade.marks_obtained) <= Number(grade.total_marks)
    );
};

// Get all grades belonging to the authenticated student
export const getStudentGrades = async (): Promise<StudentGrade[]> => {
    const response = await api.get<GradesApiResponse>("/student/grades");

    if (
        !response.data.success ||
        !Array.isArray(response.data.data)
    ) {
        throw new Error(
            response.data.message || "Unable to load student grades."
        );
    }

    return response.data.data.filter(isValidGrade);
};

// Get grades for a specific course
export const getStudentGradeByCourse = async (
    courseId: number
): Promise<StudentGrade[]> => {
    if (!Number.isInteger(courseId) || courseId <= 0) {
        throw new Error("Invalid course ID.");
    }

    const response = await api.get<GradesApiResponse>(
        `/student/grades/course/${courseId}`
    );

    if (
        !response.data.success ||
        !Array.isArray(response.data.data)
    ) {
        throw new Error(
            response.data.message || "Unable to load course grades."
        );
    }

    return response.data.data.filter(isValidGrade);
};

// Get one grade by its ID
export const getStudentGradeById = async (
    gradeId: number
): Promise<StudentGrade> => {
    if (!Number.isInteger(gradeId) || gradeId <= 0) {
        throw new Error("Invalid grade ID.");
    }

    const response = await api.get<GradeApiResponse>(
        `/student/grades/${gradeId}`
    );

    if (
        !response.data.success ||
        !response.data.data ||
        !isValidGrade(response.data.data)
    ) {
        throw new Error(
            response.data.message || "Unable to load grade details."
        );
    }

    return response.data.data;
};
