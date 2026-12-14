
import api from "../../services/api";

export interface PendingCourse {
    course_id: number;
    teacher_id: number;
    course_title: string;
    course_code: string;
    category?: string;
    credits?: number;
    teacher_email?: string;
    status: "draft" | "published" | "archived";
    approval_status: "not_required" | "pending" | "approved" | "rejected";
    approval_feedback?: string | null;
}

export const getPendingCourses = async (): Promise<PendingCourse[]> => {
    const response = await api.get("/admin/courses/pending");
    return response.data.data;
};

// Get all courses created by teachers
export const getAllTeacherCourses = async (): Promise<PendingCourse[]> => {
    const response = await api.get("/admin/courses/");
    return response.data.data;
};

// Approve and publish course
export const approveAndPublishCourse = async (courseId: number) => {
    const response = await api.patch(
        `/admin/courses/${courseId}/approve`
    );

    return response.data;
};

// Reject course
export const rejectCourse = async (
    courseId: number,
    feedback: string
) => {
    const response = await api.patch(
        `/admin/courses/${courseId}/reject`,
        { feedback }
    );

    return response.data;
};
