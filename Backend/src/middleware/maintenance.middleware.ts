
import type { Request, Response, NextFunction } from "express";
import type { RowDataPacket } from "mysql2";
import pool from "../config/database.js";

interface MaintenanceSetting extends RowDataPacket {
    setting_key: string;
    setting_value: string | null;
}

export async function maintenanceMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const [rows] = await pool.query<MaintenanceSetting[]>(
            `SELECT setting_key, setting_value
             FROM system_settings
            WHERE setting_key IN (?, ?, ?, ?)`,
[
    "maintenance_mode",
    "allow_admin_access",
    "maintenance_title",
    "maintenance_message"
]
        );

        const maintenanceMode =
            rows.find((row) => row.setting_key === "maintenance_mode")
                ?.setting_value === "true";

        const allowAdminAccess =
            rows.find((row) => row.setting_key === "allow_admin_access")
                ?.setting_value === "true";
const maintenanceTitle =
    rows.find((row) => row.setting_key === "maintenance_title")
        ?.setting_value || "Website Under Maintenance";

const maintenanceMessage =
    rows.find((row) => row.setting_key === "maintenance_message")
        ?.setting_value ||
    "We are currently improving our learning platform. Please try again later.";
        if (!maintenanceMode) {
            next();
            return;
        }

        if (req.user?.role === "admin" && allowAdminAccess) {
            next();
            return;
        }

        res.status(503).json({
    success: false,
    title: maintenanceTitle,
    message: maintenanceMessage
});
    } catch (error) {
        console.error("Maintenance middleware error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to verify platform maintenance status."
        });
    }
}
