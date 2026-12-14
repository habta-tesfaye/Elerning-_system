
import { useEffect, useState } from "react";
import {
    getAllSettings,
    createSetting,
    updateSetting
} from "../services/settings.service";

import "./GeneralSettings.css";

interface GeneralSettingsProps {
    onSaved?: () => void;
}

interface GeneralSettingValues {
    site_name: string;
    site_description: string;
    support_email: string;
    site_url: string;
    default_language: string;
    default_timezone: string;
    site_logo: string;
}

const defaultValues: GeneralSettingValues = {
    site_name: "E-Learning Management System",
    site_description: "",
    support_email: "",
    site_url: "",
    default_language: "English",
    default_timezone: "Africa/Addis_Ababa",
    site_logo: ""
};

function GeneralSettings({ onSaved }: GeneralSettingsProps) {

    const [values, setValues] =
        useState<GeneralSettingValues>(defaultValues);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        async function loadGeneralSettings() {
            try {
                const settings = await getAllSettings();

                const updatedValues = { ...defaultValues };

                settings.forEach((setting) => {
                    const key = setting.setting_key;

                    if (key in updatedValues) {
                        updatedValues[key as keyof GeneralSettingValues] =
                            setting.setting_value ?? "";
                    }
                });

                setValues(updatedValues);

            } catch (err) {
                console.error(err);
                setError("Failed to load general settings.");
            } finally {
                setLoading(false);
            }
        }

        void loadGeneralSettings();
    }, []);

    function handleChange(
        field: keyof GeneralSettingValues,
        value: string
    ) {
        setValues((previous) => ({
            ...previous,
            [field]: value
        }));
    }

    async function handleSave(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            for (const [key, value] of Object.entries(values)) {

                const existingSetting = (await getAllSettings())
                    .find((setting) => setting.setting_key === key);

                if (existingSetting) {
                    await updateSetting(key, {
                        setting_value: value
                    });
                } else {
                    await createSetting({
                        setting_key: key,
                        setting_value: value,
                        description: `General system setting: ${key}`
                    });
                }
            }

            setSuccess("General settings saved successfully!");
            onSaved?.();

        } catch (err) {
            console.error(err);
            setError("Failed to save general settings.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <p>Loading general settings...</p>;
    }

    return (
        <div className="general-settings">

            <div className="general-settings-heading">
                <h2>General Settings</h2>
                <p>Manage your E-learning platform information.</p>
            </div>

            {error && (
                <div className="general-message error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="general-message success-message">
                    {success}
                </div>
            )}

            <form onSubmit={handleSave}>

                <div className="general-settings-grid">

                    <div className="general-form-group">
                        <label>Platform Name</label>
                        <input
                            type="text"
                            value={values.site_name}
                            onChange={(e) =>
                                handleChange("site_name", e.target.value)
                            }
                            required
                        />
                    </div>

                    <div className="general-form-group">
                        <label>Support Email</label>
                        <input
                            type="email"
                            value={values.support_email}
                            onChange={(e) =>
                                handleChange("support_email", e.target.value)
                            }
                            placeholder="support@example.com"
                        />
                    </div>

                    <div className="general-form-group full-width">
                        <label>Platform Description</label>
                        <textarea
                            value={values.site_description}
                            onChange={(e) =>
                                handleChange("site_description", e.target.value)
                            }
                            rows={4}
                        />
                    </div>

                    <div className="general-form-group">
                        <label>Website URL</label>
                        <input
                            type="url"
                            value={values.site_url}
                            onChange={(e) =>
                                handleChange("site_url", e.target.value)
                            }
                            placeholder="https://example.com"
                        />
                    </div>

                    <div className="general-form-group">
                        <label>Default Language</label>
                        <select
                            value={values.default_language}
                            onChange={(e) =>
                                handleChange("default_language", e.target.value)
                            }
                        >
                            <option value="English">English</option>
                            <option value="Amharic">Amharic</option>
                        </select>
                    </div>

                    <div className="general-form-group">
                        <label>Default Timezone</label>
                        <select
                            value={values.default_timezone}
                            onChange={(e) =>
                                handleChange("default_timezone", e.target.value)
                            }
                        >
                            <option value="Africa/Addis_Ababa">
                                Africa/Addis_Ababa
                            </option>
                            <option value="UTC">UTC</option>
                            <option value="Europe/London">Europe/London</option>
                        </select>
                    </div>

                    <div className="general-form-group">
                        <label>Platform Logo URL</label>
                        <input
                            type="url"
                            value={values.site_logo}
                            onChange={(e) =>
                                handleChange("site_logo", e.target.value)
                            }
                            placeholder="https://example.com/logo.png"
                        />
                    </div>

                </div>

                <div className="general-settings-actions">
                    <button type="submit" disabled={saving}>
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>

            </form>
        </div>
    );
}

export default GeneralSettings;
