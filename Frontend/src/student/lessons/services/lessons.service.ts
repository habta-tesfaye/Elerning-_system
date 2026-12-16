
import api from "../../../services/api";

// Lesson information returned by the backend.
export interface StudentLesson {
    lesson_id: number;
    course_id: number;
    lesson_title: string;
    lesson_description: string | null;
    content: string | null;
    video_url: string | null;
    file_url: string | null;
    lesson_order: number;

    course_code?: string;
    course_title?: string;

    created_at?: string;
    updated_at?: string;
}

// Get all lessons belonging to the student's enrolled courses.
// Backend: GET /api/student/lessons
export const getStudentLessons = async (): Promise<StudentLesson[]> => {
    const response = await api.get("/student/lessons");

    const data = response.data?.data;

    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.lessons)) {
        return data.lessons;
    }

    return [];
};

// Get lessons for one enrolled course.
// Backend: GET /api/student/lessons/course/:courseId
export const getStudentLessonsByCourse = async (
    courseId: number
): Promise<StudentLesson[]> => {
    if (!Number.isInteger(courseId) || courseId <= 0) {
        throw new Error("Invalid course ID.");
    }

    const response = await api.get(
        `/student/lessons/course/${courseId}`
    );

    const data = response.data?.data;

    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.lessons)) {
        return data.lessons;
    }

    return [];
};

// Get one lesson by its ID.
// Backend: GET /api/student/lessons/:lessonId
export const getStudentLessonById = async (
    lessonId: number
): Promise<StudentLesson> => {
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
        throw new Error("Invalid lesson ID.");
    }

    const response = await api.get(
        `/student/lessons/${lessonId}`
    );

    const data = response.data?.data;

    if (!data) {
        throw new Error("Lesson information was not found.");
    }

    return data;
};
