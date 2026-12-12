
import api from "../../../services/api";

// One setting returned from the backend
export interface SystemSetting {
    setting_id: number;
    setting_key: string;
    setting_value: string | null;
    description: string | null;
    updated_by: number | null;
    created_at: string;
    updated_at: string;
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

// Standard API response
interface SettingsResponse {
    success: boolean;
    message: string;
    total?: number;
    data: SystemSetting[];
}

// Response for one setting
interface SettingResponse {
    success: boolean;
    message: string;
    data: SystemSetting;
}

// Get all settings
export async function getAllSettings(): Promise<SystemSetting[]> {
    const response = await api.get<SettingsResponse>("/admin/settings");

    return response.data.data;
}

// Get one setting
export async function getSettingByKey(
    settingKey: string
): Promise<SystemSetting> {
    const response = await api.get<SettingResponse>(
        `/admin/settings/${encodeURIComponent(settingKey)}`
    );

    return response.data.data;
}

// Create a setting
export async function createSetting(
    settingData: CreateSettingData
): Promise<SystemSetting> {
    const response = await api.post<SettingResponse>(
        "/admin/settings",
        settingData
    );

    return response.data.data;
}

// Update a setting
export async function updateSetting(
    settingKey: string,
    settingData: UpdateSettingData
): Promise<SystemSetting> {
    const response = await api.put<SettingResponse>(
        `/admin/settings/${encodeURIComponent(settingKey)}`,
        settingData
    );

    return response.data.data;
}

// Delete a setting
export async function deleteSetting(
    settingKey: string
): Promise<void> {
    await api.delete(
        `/admin/settings/${encodeURIComponent(settingKey)}`
    );
}
