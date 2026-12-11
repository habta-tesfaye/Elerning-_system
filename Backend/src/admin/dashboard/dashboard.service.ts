
import pool from "../../config/database.js";
import type { RowDataPacket } from "mysql2";

export interface AdminDashboardStats {
    totalUsers: number;
    totalStudents: number;
    totalTeachers: number;
    totalAdmins: number;
    activeUsers: number;
    inactiveUsers: number;
    suspendedUsers: number;
}

export const getAdminDashboardStats =
    async (): Promise<AdminDashboardStats> => {

        const [rows] = await pool.query<RowDataPacket[]>(`
            SELECT
                COUNT(*) AS totalUsers,

                SUM(role = 'student') AS totalStudents,

                SUM(role = 'teacher') AS totalTeachers,

                SUM(role = 'admin') AS totalAdmins,

                SUM(status = 'active') AS activeUsers,

                SUM(status = 'inactive') AS inactiveUsers,

                SUM(status = 'suspended') AS suspendedUsers

            FROM users
        `);

      const stats = rows[0];

if (!stats) {
    throw new Error("Admin dashboard statistics not found");
}

        return {
            totalUsers: Number(stats.totalUsers),
            totalStudents: Number(stats.totalStudents),
            totalTeachers: Number(stats.totalTeachers),
            totalAdmins: Number(stats.totalAdmins),
            activeUsers: Number(stats.activeUsers),
            inactiveUsers: Number(stats.inactiveUsers),
            suspendedUsers: Number(stats.suspendedUsers)
        };
    };
