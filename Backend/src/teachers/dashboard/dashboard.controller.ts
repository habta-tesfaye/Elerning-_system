
import type { Request, Response } from "express";
import { getTeacherDashboardStats } from "./dashboard.service.js";

export const getTeacherDashboard = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const teacherId = req.user?.userId;

        if (!teacherId) {
            res.status(401).json({
                success: false,
                message: "Teacher authentication required"
            });
            return;
        }

        const stats = await getTeacherDashboardStats(teacherId);

        res.status(200).json({
            success: true,
            message: "Teacher dashboard loaded successfully",
            data: stats
        });

    } catch (error) {
        console.error("Teacher dashboard error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load teacher dashboard"
        });
    }
};
