
import { useEffect, useState } from "react";

import {
    getAllSettings,
    createSetting,
    updateSetting
} from "../services/settings.service";

import "./CertificateSettings.css";

interface CertificateValues {
    certificate_enabled: boolean;
    automatic_certificate: boolean;
    minimum_completion_percentage: string;
    certificate_prefix: string;
}

const defaultValues: CertificateValues = {
    certificate_enabled: true,
    automatic_certificate: true,
    minimum_completion_percentage: "80",
    certificate_prefix: "CERT"
};

function CertificateSettings() {
    const [values, setValues] = useState<CertificateValues>(defaultValues);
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
                        case "certificate_enabled":
                            updatedValues.certificate_enabled = value === "true";
                            break;

                        case "automatic_certificate":
                            updatedValues.automatic_certificate = value === "true";
                            break;

                        case "minimum_completion_percentage":
                            updatedValues.minimum_completion_percentage = value ?? "80";
                            break;

                        case "certificate_prefix":
                            updatedValues.certificate_prefix = value ?? "CERT";
                            break;
                    }
                });

                setValues(updatedValues);
            } catch (err) {
                console.error("Load certificate settings error:", err);
                setError("Failed to load certificate settings.");
            }
        }

        void loadSettings();
    }, []);

    function handleChange(
        field: keyof CertificateValues,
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
        const percentage = Number(values.minimum_completion_percentage);

        if (
            !Number.isInteger(percentage) ||
            percentage < 1 ||
            percentage > 100
        ) {
            setError("Minimum completion percentage must be between 1 and 100.");
            return;
        }

        const prefix = values.certificate_prefix.trim();

        if (!prefix) {
            setError("Certificate prefix is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const existingSettings = await getAllSettings();

            const settingsToSave = [
                {
                    key: "certificate_enabled",
                    value: String(values.certificate_enabled)
                },
                {
                    key: "automatic_certificate",
                    value: String(values.automatic_certificate)
                },
                {
                    key: "minimum_completion_percentage",
                    value: values.minimum_completion_percentage
                },
                {
                    key: "certificate_prefix",
                    value: prefix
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
                        description: `Certificate setting: ${item.key}`
                    });
                }
            }

            setMessage("Certificate settings saved successfully!");
        } catch (err) {
            console.error("Save certificate settings error:", err);
            setError("Failed to save certificate settings.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="certificate-settings">

            <div className="certificate-settings-heading">
                <h2>Certificate Settings</h2>
                <p>Configure certificate generation and completion requirements.</p>
            </div>

            <div className="certificate-option">
                <div>
                    <h3>Enable Certificates</h3>
                    <p>Allow certificates to be issued for completed courses.</p>
                </div>

                <button
                    type="button"
                    className={`certificate-toggle ${
                        values.certificate_enabled ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange(
                            "certificate_enabled",
                            !values.certificate_enabled
                        )
                    }
                >
                    {values.certificate_enabled ? "ON" : "OFF"}
                </button>
            </div>

            <div className="certificate-option">
                <div>
                    <h3>Automatic Certificates</h3>
                    <p>Automatically issue certificates when requirements are met.</p>
                </div>

                <button
                    type="button"
                    className={`certificate-toggle ${
                        values.automatic_certificate ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange(
                            "automatic_certificate",
                            !values.automatic_certificate
                        )
                    }
                >
                    {values.automatic_certificate ? "ON" : "OFF"}
                </button>
            </div>

            <div className="certificate-field">
                <label htmlFor="minimum-completion">
                    Minimum Course Completion (%)
                </label>

                <input
                    id="minimum-completion"
                    type="number"
                    min="1"
                    max="100"
                    value={values.minimum_completion_percentage}
                    onChange={(event) =>
                        handleChange(
                            "minimum_completion_percentage",
                            event.target.value
                        )
                    }
                />
            </div>

            <div className="certificate-field">
                <label htmlFor="certificate-prefix">
                    Certificate Code Prefix
                </label>

                <input
                    id="certificate-prefix"
                    type="text"
                    maxLength={15}
                    value={values.certificate_prefix}
                    onChange={(event) =>
                        handleChange(
                            "certificate_prefix",
                            event.target.value
                        )
                    }
                    placeholder="Example: CERT"
                />
            </div>

            {error && (
                <div className="certificate-message error-message">
                    {error}
                </div>
            )}

            {message && (
                <div className="certificate-message success-message">
                    {message}
                </div>
            )}

            <div className="certificate-settings-actions">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Certificate Settings"}
                </button>
            </div>

        </section>
    );
}

export default CertificateSettings;
