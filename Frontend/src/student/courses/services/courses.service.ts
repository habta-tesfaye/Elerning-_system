import api from "../../../services/api";

export interface StudentCourse {
    course_id: number;
    course_code: string;
    course_title: string;
    description: string | null;
    category: string | null;
    credit_hours: number;
    course_image: string | null;
    status: string;
}

export const getStudentCourses = async (): Promise<StudentCourse[]> => {
    const response = await api.get("/student/courses");
    return response.data.data;
};

export const getStudentCourseById = async (
    courseId: number
): Promise<StudentCourse> => {
    const response = await api.get(`/student/courses/${courseId}`);
    return response.data.data;
};