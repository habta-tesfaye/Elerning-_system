
import type { Request, Response } from "express";

import {
    getAllSettings,
    getSettingByKey,
    createSetting,
    updateSetting,
    deleteSetting
} from "./settings.service.js";

import type {
    CreateSettingData,
    UpdateSettingData
} from "./settings.service.js";

// Get all settings
export async function getSettings(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const settings = await getAllSettings();

        res.status(200).json({
            success: true,
            message: "Settings retrieved successfully",
            total: settings.length,
            data: settings
        });
    } catch (error) {
        console.error("Get settings error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve settings"
        });
    }
}

// Get one setting
export async function getSetting(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const settingKey = String(req.params.key ?? "");

        if (!settingKey) {
            res.status(400).json({
                success: false,
                message: "Setting key is required"
            });
            return;
        }

        const setting = await getSettingByKey(settingKey);

        if (!setting) {
            res.status(404).json({
                success: false,
                message: "Setting not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Setting retrieved successfully",
            data: setting
        });
    } catch (error) {
        console.error("Get setting error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve setting"
        });
    }
}

// Get general settings used by public website pages
export async function getPublicGeneralSettings(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const[ siteName,
            siteLogo,
            supportEmail,
            siteUrl,
            siteDescription,
            defaultLanguage,
            defaultTimezone
        ] = await Promise.all([
            getSettingByKey("site_name"),
            getSettingByKey("site_logo"),
            getSettingByKey("support_email"),
            getSettingByKey("site_url"),
            getSettingByKey("site_description"),
            getSettingByKey("default_language"),
            getSettingByKey("default_timezone")
        ]);

        res.status(200).json({
            success: true,
            message: "Public general settings retrieved successfully",
            data: {
                site_name: siteName?.setting_value ?? "E-Learning Management System",
                site_logo: siteLogo?.setting_value ?? "",
                support_email: supportEmail?.setting_value ?? "",
                site_url: siteUrl?.setting_value ?? "",
                site_description: siteDescription?.setting_value ?? "",
                default_language: defaultLanguage?.setting_value ?? "en",
                default_timezone: defaultTimezone?.setting_value ?? "UTC"
            }
        });
    } catch (error) {
        console.error("Get public general settings error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve public general settings"
        });
    }
}

// Create a setting
export async function addSetting(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const { setting_key, setting_value, description } = req.body;

        if (
            typeof setting_key !== "string" ||
            !setting_key.trim() ||
            (setting_value !== null && typeof setting_value !== "string")
        ) {
            res.status(400).json({
                success: false,
                message: "Valid setting key and setting value are required"
            });
            return;
        }

        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required"
            });
            return;
        }

        const data: CreateSettingData = {
            setting_key,
            setting_value,
            description
        };

        const setting = await createSetting(data, req.user.userId);

        res.status(201).json({
            success: true,
            message: "Setting created successfully",
            data: setting
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Failed to create setting";

        const isDuplicate = message.includes("Duplicate entry");

        res.status(isDuplicate ? 409 : 400).json({
            success: false,
            message: isDuplicate ? "Setting key already exists" : message
        });
    }
}

// Update a setting
export async function editSetting(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const settingKey = String(req.params.key ?? "");
        const { setting_value, description } = req.body;

        if (!settingKey) {
            res.status(400).json({
                success: false,
                message: "Setting key is required"
            });
            return;
        }

        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required"
            });
            return;
        }

        if (
            setting_value === undefined &&
            description === undefined
        ) {
            res.status(400).json({
                success: false,
                message: "Provide a setting value or description"
            });
            return;
        }

        const data: UpdateSettingData = {};

        if (setting_value !== undefined) {
            if (setting_value !== null && typeof setting_value !== "string") {
                res.status(400).json({
                    success: false,
                    message: "Setting value must be text or null"
                });
                return;
            }

            data.setting_value = setting_value;
        }

        if (description !== undefined) {
            if (description !== null && typeof description !== "string") {
                res.status(400).json({
                    success: false,
                    message: "Description must be text or null"
                });
                return;
            }

            data.description = description;
        }

        const setting = await updateSetting(
            settingKey,
            data,
            req.user.userId
        );

        if (!setting) {
            res.status(404).json({
                success: false,
                message: "Setting not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Setting updated successfully",
            data: setting
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Failed to update setting";

        res.status(400).json({
            success: false,
            message
        });
    }
}

// Delete a setting
export async function removeSetting(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const settingKey = String(req.params.key ?? "");

        if (!settingKey) {
            res.status(400).json({
                success: false,
                message: "Setting key is required"
            });
            return;
        }

        const deleted = await deleteSetting(settingKey);

        if (!deleted) {
            res.status(404).json({
                success: false,
                message: "Setting not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Setting deleted successfully"
        });
    } catch (error) {
        console.error("Delete setting error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete setting"
        });
    }
}
