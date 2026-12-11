
import type { Request, Response } from "express";
import { getStudentDashboard } from "./dashboard.service.js";

export const getStudentDashboardData = async (
    req: Request,
    res: Response
) => {
    try {
        const studentId = req.user!.userId;

        const dashboard = await getStudentDashboard(studentId);

        return res.status(200).json({
            success: true,
            message: "Student dashboard loaded successfully",
            data: dashboard
        });
    } catch (error) {
        console.error("Student dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to load student dashboard"
        });
    }
};
