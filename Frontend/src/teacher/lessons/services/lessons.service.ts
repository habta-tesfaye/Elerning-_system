
import api from "../../../services/api";

// Lesson data returned by the backend.
export interface TeacherLesson {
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

// Course data returned by the backend.
export interface TeacherCourse {
    course_id: number;
    course_title: string;
    course_code: string;
    status?: "draft" | "published" | "archived";
    approval_status?: "not_required" | "pending" | "approved" | "rejected";
}

// Data sent when creating or updating a lesson.
export interface LessonInput {
    course_id: number;
    lesson_title: string;
    lesson_description?: string | null;
    content?: string | null;
    video_url?: string | null;
    file_url?: string | null;
    lesson_order?: number;
}

// Get all courses belonging to the logged-in teacher.
export const getTeacherCourses = async (): Promise<TeacherCourse[]> => {
    const response = await api.get("/teacher/courses");

    return response.data.data;
};

// Get all lessons belonging to the logged-in teacher.
export const getTeacherLessons = async (): Promise<TeacherLesson[]> => {
    const response = await api.get("/teacher/lessons");

    return response.data.data;
};

// Get lessons belonging to one course.
export const getTeacherLessonsByCourse = async (
    courseId: number
): Promise<TeacherLesson[]> => {
    const response = await api.get(
        `/teacher/lessons/course/${courseId}`
    );

    return response.data.data;
};

// Get one lesson by ID.
export const getTeacherLessonById = async (
    lessonId: number
): Promise<TeacherLesson> => {
    const response = await api.get(
        `/teacher/lessons/${lessonId}`
    );

    return response.data.data;
};

// Create a new lesson.
export const createTeacherLesson = async (
    lessonData: LessonInput
) => {
    const response = await api.post(
        "/teacher/lessons",
        {
            ...lessonData,
            course_id: Number(lessonData.course_id)
        }
    );

    return response.data;
};

// Update an existing lesson.
export const updateTeacherLesson = async (
    lessonId: number,
    lessonData: Partial<LessonInput>
) => {
    const response = await api.put(
        `/teacher/lessons/${lessonId}`,
        lessonData
    );

    return response.data;
};

// Delete a lesson.
export const deleteTeacherLesson = async (
    lessonId: number
) => {
    const response = await api.delete(
        `/teacher/lessons/${lessonId}`
    );

    return response.data;
};
