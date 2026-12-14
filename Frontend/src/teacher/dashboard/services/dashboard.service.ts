import api from "../../../services/api";

// Define the information returned by the teacher dashboard API
export interface TeacherDashboardData {
    totalCourses: number;
    publishedCourses: number;
    enrolledStudents: number;
    totalLessons: number;
    totalAssignments: number;
    pendingSubmissions: number;
    totalExams: number;
}

// Get teacher dashboard information from the backend
export const getTeacherDashboard = async (): Promise<TeacherDashboardData> => {

    const response = await api.get<{
        success: boolean;
        message: string;
        data: TeacherDashboardData;
    }>("/teacher/dashboard");

    return response.data.data;
};