
import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

// Setting data returned from MySQL
export interface SystemSetting extends RowDataPacket {
    setting_id: number;
    setting_key: string;
    setting_value: string | null;
    description: string | null;
    updated_by: number | null;
    created_at: Date;
    updated_at: Date;
}

// Data required to create a setting
export interface CreateSettingData {
    setting_key: string;
    setting_value: string | null;
    description?: string | null;
}

// Data allowed when updating a setting
export interface UpdateSettingData {
    setting_value?: string | null;
    description?: string | null;
}

// Validate setting key
function validateSettingKey(key: string): void {
    if (!key || key.trim().length === 0) {
        throw new Error("Setting key is required");
    }

    if (key.length > 100) {
        throw new Error("Setting key cannot exceed 100 characters");
    }
}

// Get all settings
export async function getAllSettings(): Promise<SystemSetting[]> {
    const [rows] = await pool.query<SystemSetting[]>(`
        SELECT *
        FROM system_settings
        ORDER BY setting_key ASC
    `);

    return rows;
}

// Get one setting by key
export async function getSettingByKey(
    settingKey: string
): Promise<SystemSetting | null> {
    const [rows] = await pool.query<SystemSetting[]>(
        `SELECT * FROM system_settings WHERE setting_key = ?`,
        [settingKey]
    );

    return rows[0] ?? null;
}

// Create a new setting
export async function createSetting(
    data: CreateSettingData,
    adminId: number
): Promise<SystemSetting> {
    validateSettingKey(data.setting_key);

    if (data.setting_value !== null &&
        typeof data.setting_value !== "string") {
        throw new Error("Setting value must be text or null");
    }

    if (data.description && data.description.length > 255) {
        throw new Error("Description cannot exceed 255 characters");
    }

    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO system_settings
        (setting_key, setting_value, description, updated_by)
        VALUES (?, ?, ?, ?)`,
        [
            data.setting_key.trim(),
            data.setting_value,
            data.description ?? null,
            adminId
        ]
    );

    const setting = await getSettingByKey(data.setting_key.trim());

    if (!setting || result.insertId === 0) {
        throw new Error("Setting creation failed");
    }

    return setting;
}

// Update an existing setting
export async function updateSetting(
    settingKey: string,
    data: UpdateSettingData,
    adminId: number
): Promise<SystemSetting | null> {
    validateSettingKey(settingKey);

    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (data.setting_value !== undefined) {
        fields.push("setting_value = ?");
        values.push(data.setting_value);
    }

    if (data.description !== undefined) {
        if (data.description !== null && data.description.length > 255) {
            throw new Error("Description cannot exceed 255 characters");
        }

        fields.push("description = ?");
        values.push(data.description);
    }

    if (fields.length === 0) {
        throw new Error("Provide at least one field to update");
    }

    fields.push("updated_by = ?");
    values.push(adminId);
    values.push(settingKey);

    const [result] = await pool.execute<ResultSetHeader>(
        `UPDATE system_settings
         SET ${fields.join(", ")}
         WHERE setting_key = ?`,
        values
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return getSettingByKey(settingKey);
}

// Delete a setting
export async function deleteSetting(
    settingKey: string
): Promise<boolean> {
    validateSettingKey(settingKey);

    const [result] = await pool.execute<ResultSetHeader>(
        `DELETE FROM system_settings WHERE setting_key = ?`,
        [settingKey]
    );

    return result.affectedRows > 0;
}
