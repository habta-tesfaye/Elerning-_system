
import { useEffect, useState } from "react";

import {
    getAllSettings,
    createSetting,
    updateSetting
} from "../services/settings.service";

import "./MaintenanceSettings.css";

interface MaintenanceValues {
    maintenance_mode: boolean;
    maintenance_message: string;
    maintenance_title: string;
    allow_admin_access: boolean;
}

const defaultValues: MaintenanceValues = {
    maintenance_mode: false,
    maintenance_message: "We are currently improving our learning platform. Please try again later.",
    maintenance_title: "Website Under Maintenance",
    allow_admin_access: true
};

function MaintenanceSettings() {
    const [values, setValues] = useState<MaintenanceValues>(defaultValues);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadSettings() {
            try {
                const settings = await getAllSettings();
                const updatedValues = { ...defaultValues };

                settings.forEach((setting) => {
                    const value = setting.setting_value;

                    switch (setting.setting_key) {
                        case "maintenance_mode":
                            updatedValues.maintenance_mode = value === "true";
                            break;

                        case "maintenance_message":
                            updatedValues.maintenance_message = value ?? "";
                            break;

                        case "maintenance_title":
                            updatedValues.maintenance_title = value ?? "";
                            break;

                        case "allow_admin_access":
                            updatedValues.allow_admin_access = value === "true";
                            break;
                    }
                });

                setValues(updatedValues);
            } catch (err) {
                console.error("Load maintenance settings error:", err);
                setError("Failed to load maintenance settings.");
            }
        }

        void loadSettings();
    }, []);

    function handleChange(
        field: keyof MaintenanceValues,
        value: string | boolean
    ) {
        setValues((previous) => ({
            ...previous,
            [field]: value
        }));

        setMessage("");
        setError("");
    }

    async function handleSave() {
        if (!values.maintenance_title.trim()) {
            setError("Maintenance title is required.");
            return;
        }

        if (!values.maintenance_message.trim()) {
            setError("Maintenance message is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const existingSettings = await getAllSettings();

            const settingsToSave = [
                {
                    key: "maintenance_mode",
                    value: String(values.maintenance_mode)
                },
                {
                    key: "maintenance_message",
                    value: values.maintenance_message.trim()
                },
                {
                    key: "maintenance_title",
                    value: values.maintenance_title.trim()
                },
                {
                    key: "allow_admin_access",
                    value: String(values.allow_admin_access)
                }
            ];

            for (const item of settingsToSave) {
                const existing = existingSettings.find(
                    (setting) => setting.setting_key === item.key
                );

                if (existing) {
                    await updateSetting(item.key, {
                        setting_value: item.value
                    });
                } else {
                    await createSetting({
                        setting_key: item.key,
                        setting_value: item.value,
                        description: `Maintenance setting: ${item.key}`
                    });
                }
            }

            setMessage("Maintenance settings saved successfully!");
        } catch (err) {
            console.error("Save maintenance settings error:", err);
            setError("Failed to save maintenance settings.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="maintenance-settings">

            <div className="maintenance-settings-heading">
                <h2>Maintenance Settings</h2>
                <p>Manage platform maintenance mode and maintenance messages.</p>
            </div>

            <div className="maintenance-option">
                <div>
                    <h3>Maintenance Mode</h3>
                    <p>Enable or disable maintenance mode for the platform.</p>
                </div>

                <button
                    type="button"
                    className={`maintenance-toggle ${
                        values.maintenance_mode ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange(
                            "maintenance_mode",
                            !values.maintenance_mode
                        )
                    }
                >
                    {values.maintenance_mode ? "ON" : "OFF"}
                </button>
            </div>

            <div className="maintenance-option">
                <div>
                    <h3>Allow Admin Access</h3>
                    <p>Allow administrators to access the platform during maintenance.</p>
                </div>

                <button
                    type="button"
                    className={`maintenance-toggle ${
                        values.allow_admin_access ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange(
                            "allow_admin_access",
                            !values.allow_admin_access
                        )
                    }
                >
                    {values.allow_admin_access ? "ON" : "OFF"}
                </button>
            </div>

            <div className="maintenance-field">
                <label htmlFor="maintenance-title">
                    Maintenance Title
                </label>

                <input
                    id="maintenance-title"
                    type="text"
                    maxLength={150}
                    value={values.maintenance_title}
                    onChange={(event) =>
                        handleChange("maintenance_title", event.target.value)
                    }
                />
            </div>

            <div className="maintenance-field">
                <label htmlFor="maintenance-message">
                    Maintenance Message
                </label>

                <textarea
                    id="maintenance-message"
                    rows={4}
                    maxLength={1000}
                    value={values.maintenance_message}
                    onChange={(event) =>
                        handleChange("maintenance_message", event.target.value)
                    }
                />
            </div>

            {error && (
                <div className="maintenance-message error-message">
                    {error}
                </div>
            )}

            {message && (
                <div className="maintenance-message success-message">
                    {message}
                </div>
            )}

            <div className="maintenance-settings-actions">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Maintenance Settings"}
                </button>
            </div>

        </section>
    );
}

export default MaintenanceSettings;
