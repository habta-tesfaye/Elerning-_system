import api from "../../../services/api";

export interface AdminDashboardData {
    totalUsers: number;
    totalStudents: number;
    totalTeachers: number;
    totalAdmins: number;
    activeUsers: number;
    inactiveUsers: number;
    suspendedUsers: number;
}

export const getAdminDashboard =
    async (): Promise<AdminDashboardData> => {

        const response = await api.get("/admin/dashboard");

        console.log("ADMIN DASHBOARD API:", response.data);

        return response.data.data;
    };