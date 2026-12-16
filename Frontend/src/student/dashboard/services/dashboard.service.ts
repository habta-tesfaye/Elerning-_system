
import api from "../../../services/api";

export interface StudentDashboardData {
    totalCourses: number;
    completedCourses: number;
    totalLessons: number;
    pendingAssignments: number;
    submittedAssignments: number;
    availableExams: number;
    totalExamAttempts: number;
    gradedCourses: number;
}

export const getStudentDashboard = async (): Promise<StudentDashboardData> => {
    const response = await api.get("/student/dashboard");

    return response.data.data;
};
