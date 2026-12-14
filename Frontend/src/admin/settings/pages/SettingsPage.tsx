
import { useEffect, useState } from "react";

import SettingItem from "../components/SettingItem";
import SettingsForm from "../components/SettingsForm";
import GeneralSettings from "../components/GeneralSettings";
import RegistrationSettings from "../components/RegistrationSettings";
import SecuritySettings from "../components/SecuritySettings";
import UploadSettings from "../components/UploadSettings";
import LearningSettings from "../components/LearningSettings";
import CertificateSettings from "../components/CertificateSettings";
import MaintenanceSettings from "../components/MaintenanceSettings";


import {
    getAllSettings,
    createSetting,
    updateSetting,
    deleteSetting
} from "../services/settings.service";

import type {
    SystemSetting,
    CreateSettingData,
    UpdateSettingData
} from "../services/settings.service";

import "./SettingsPage.css";

function SettingsPage() {

    // Store all settings
    const [settings, setSettings] = useState<SystemSetting[]>([]);

    // Store the setting currently being edited
    const [selectedSetting, setSelectedSetting] =
        useState<SystemSetting | null>(null);

    // Control form visibility
    const [showForm, setShowForm] = useState(false);

    // Loading state
    const [loading, setLoading] = useState(true);

    // Error message
    const [error, setError] = useState("");

    // ==================================
    // LOAD ALL SETTINGS
    // ==================================
    async function loadSettings() {
        try {
            setLoading(true);
            setError("");

            const data = await getAllSettings();

            setSettings(data);

        } catch (error) {
            console.error("Failed to load settings:", error);

            setError("Failed to load settings. Please try again.");

        } finally {
            setLoading(false);
        }
    }

    // Load settings when page opens
    useEffect(() => {
        void loadSettings();
    }, []);

    // ==================================
    // OPEN CREATE FORM
    // ==================================
    function handleCreate() {
        setSelectedSetting(null);
        setShowForm(true);
    }

    // ==================================
    // OPEN EDIT FORM
    // ==================================
    function handleEdit(setting: SystemSetting) {
        setSelectedSetting(setting);
        setShowForm(true);
    }

    // ==================================
    // CREATE OR UPDATE SETTING
    // ==================================
    async function handleSubmit(
        data: CreateSettingData | UpdateSettingData
    ): Promise<void> {

        try {

            if (selectedSetting === null) {

                // Create new setting
                if (!("setting_key" in data)) {
                    throw new Error("Setting key is required.");
                }

                await createSetting(data);

                alert("Setting created successfully!");

            } else {

                // Update existing setting
                await updateSetting(
                    selectedSetting.setting_key,
                    {
                        setting_value: data.setting_value,
                        description: data.description
                    }
                );

                alert("Setting updated successfully!");
            }

            // Close form
            setShowForm(false);
            setSelectedSetting(null);

            // Reload settings
            await loadSettings();

        } catch (error) {

            console.error("Save setting error:", error);

            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to save setting."
            );

            throw error;
        }
    }

    // ==================================
    // DELETE SETTING
    // ==================================
    async function handleDelete(settingKey: string) {

        const confirmed = window.confirm(
            `Are you sure you want to delete "${settingKey}"?`
        );

        if (!confirmed) {
            return;
        }

        try {

            await deleteSetting(settingKey);

            alert("Setting deleted successfully!");

            await loadSettings();

        } catch (error) {

            console.error("Delete setting error:", error);

            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to delete setting."
            );
        }
    }

    // ==================================
    // CLOSE FORM
    // ==================================
    function handleCancel() {
        setShowForm(false);
        setSelectedSetting(null);
    }

    // ==================================
    // PAGE UI
    // ==================================
    return (

        <div className="admin-settings-page">

            {/* PAGE HEADER */}
            <div className="settings-page-header">

                <div>
                    <h1>System Settings</h1>

                    <p>
                        Manage your E-learning system configuration.
                    </p>
                </div>

                {!showForm && (

                    <button
                        type="button"
                        className="add-setting-btn"
                        onClick={handleCreate}
                    >
                        + Add New Setting
                    </button>

                )}

            </div>

            {/* ERROR MESSAGE */}
            {error && (

                <div className="settings-error">
                    {error}
                </div>

            )}

            {/* GENERAL SETTINGS */}
            <GeneralSettings onSaved={loadSettings} />
           {/* REGISTRATION SETTINGS */}
             <RegistrationSettings />

             {/* SECURITY SETTINGS */}
             <SecuritySettings />
            {/* UPLOAD SETTINGS */}
             <UploadSettings />
             {/* LEARNING SETTINGS */}
             <LearningSettings />

             {/* CERTIFICATE SETTINGS */}
             <CertificateSettings />
             {/* MAINTENANCE SETTINGS */}
              <MaintenanceSettings />
            {/* SETTINGS FORM */}
            {showForm && (

                <div className="settings-form-container">

                    <SettingsForm
                        setting={selectedSetting}
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                    />

                </div>

            )}

            {/* SETTINGS LIST */}
            <div className="settings-list-container">

                <div className="settings-list-header">

                    <h2>All Settings</h2>

                    <span>
                        Total Settings: {settings.length}
                    </span>

                </div>

                {loading ? (

                    <p>Loading settings...</p>

                ) : settings.length === 0 ? (

                    <div className="settings-empty">

                        <h3>No Settings Found</h3>

                        <p>
                            There are currently no system settings.
                        </p>

                    </div>

                ) : (

                    <div className="settings-list">

                        {settings.map((setting) => (

                            <SettingItem
                                key={setting.setting_id}
                                setting={setting}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />

                        ))}

                    </div>

                )}

            </div>

        </div>
    );
}

export default SettingsPage;
