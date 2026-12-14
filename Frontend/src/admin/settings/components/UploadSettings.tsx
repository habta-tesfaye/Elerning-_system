
import { useEffect, useState } from "react";
import "./UploadSettings.css";

import {
    getAllSettings,
    createSetting,
    updateSetting
} from "../services/settings.service";

interface UploadValues {
    file_uploads_enabled: boolean;
    upload_max_size_mb: string;
    max_image_size_mb: string;
    max_document_size_mb: string;
    allowed_file_types: string;
}

const defaultValues: UploadValues = {
    file_uploads_enabled: true,
    upload_max_size_mb: "20",
    max_image_size_mb: "5",
    max_document_size_mb: "20",
    allowed_file_types: "pdf,doc,docx,jpg,jpeg,png"
};

function UploadSettings() {

    const [values, setValues] = useState<UploadValues>(defaultValues);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // LOAD SETTINGS
    useEffect(() => {

        async function loadSettings() {

            try {
                const settings = await getAllSettings();

                const getValue = (key: string, fallback: string) =>
                    settings.find(
                        (setting) => setting.setting_key === key
                    )?.setting_value ?? fallback;

                setValues({
                    file_uploads_enabled:
                        getValue("file_uploads_enabled", "true") === "true",

                    upload_max_size_mb:
                        getValue("upload_max_size_mb", "20"),

                    max_image_size_mb:
                        getValue("max_image_size_mb", "5"),

                    max_document_size_mb:
                        getValue("max_document_size_mb", "20"),

                    allowed_file_types:
                        getValue(
                            "allowed_file_types",
                            "pdf,doc,docx,jpg,jpeg,png"
                        )
                });

            } catch (err) {
                console.error(err);
                setError("Failed to load upload settings.");
            } finally {
                setLoading(false);
            }
        }

        void loadSettings();

    }, []);

    // HANDLE INPUT CHANGES
    function handleChange(
        field: keyof UploadValues,
        value: string | boolean
    ) {
        setValues((previous) => ({
            ...previous,
            [field]: value
        }));

        setError("");
        setSuccess("");
    }

    // SAVE SETTINGS
    async function handleSave() {

        const maxSize = Number(values.upload_max_size_mb);
        const imageSize = Number(values.max_image_size_mb);
        const documentSize = Number(values.max_document_size_mb);

        if (!Number.isInteger(maxSize) || maxSize < 1 || maxSize > 500) {
            setError("Maximum upload size must be between 1 and 500 MB.");
            return;
        }

        if (!Number.isInteger(imageSize) || imageSize < 1 || imageSize > maxSize) {
            setError("Image size must be between 1 MB and maximum upload size.");
            return;
        }

        if (!Number.isInteger(documentSize) || documentSize < 1 || documentSize > maxSize) {
            setError("Document size must be between 1 MB and maximum upload size.");
            return;
        }

        const fileTypes = [
            ...new Set(
                values.allowed_file_types
                    .split(",")
                    .map((type) => type.trim().toLowerCase())
                    .filter(Boolean)
            )
        ];

        if (
            fileTypes.length === 0 ||
            fileTypes.some((type) => !/^[a-z0-9]+$/.test(type))
        ) {
            setError("Enter valid file extensions separated by commas.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {

            const existingSettings = await getAllSettings();

            const settingsToSave = [
                {
                    key: "file_uploads_enabled",
                    value: String(values.file_uploads_enabled),
                    description: "Enable or disable file uploads."
                },
                {
                    key: "upload_max_size_mb",
                    value: String(maxSize),
                    description: "Maximum allowed upload size in MB."
                },
                {
                    key: "max_image_size_mb",
                    value: String(imageSize),
                    description: "Maximum image upload size in MB."
                },
                {
                    key: "max_document_size_mb",
                    value: String(documentSize),
                    description: "Maximum document upload size in MB."
                },
                {
                    key: "allowed_file_types",
                    value: fileTypes.join(","),
                    description: "Allowed file extensions."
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
                        description: item.description
                    });
                }
            }

            setValues((previous) => ({
                ...previous,
                upload_max_size_mb: String(maxSize),
                max_image_size_mb: String(imageSize),
                max_document_size_mb: String(documentSize),
                allowed_file_types: fileTypes.join(",")
            }));

            setSuccess("Upload settings saved successfully!");

        } catch (err) {
            console.error(err);
            setError("Failed to save upload settings.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <p>Loading upload settings...</p>;
    }

    return (
        <div className="upload-settings">

            <div className="upload-settings-heading">
                <h2>Upload Settings</h2>
                <p>Manage file upload limits and allowed file formats.</p>
            </div>

            {error && (
                <div className="upload-message error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="upload-message success-message">
                    {success}
                </div>
            )}

            <div className="upload-option">
                <div>
                    <h3>File Uploads</h3>
                    <p>Allow students and teachers to upload files.</p>
                </div>

                <button
                    type="button"
                    className={`upload-toggle ${
                        values.file_uploads_enabled ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange(
                            "file_uploads_enabled",
                            !values.file_uploads_enabled
                        )
                    }
                    aria-pressed={values.file_uploads_enabled}
                >
                    {values.file_uploads_enabled ? "ON" : "OFF"}
                </button>
            </div>

            <div className="upload-field">
                <label htmlFor="upload_max_size_mb">
                    Maximum Upload Size (MB)
                </label>

                <input
                    id="upload_max_size_mb"
                    type="number"
                    min="1"
                    max="500"
                    value={values.upload_max_size_mb}
                    onChange={(event) =>
                        handleChange("upload_max_size_mb", event.target.value)
                    }
                />
            </div>

            <div className="upload-field">
                <label htmlFor="max_image_size_mb">
                    Maximum Image Size (MB)
                </label>

                <input
                    id="max_image_size_mb"
                    type="number"
                    min="1"
                    value={values.max_image_size_mb}
                    onChange={(event) =>
                        handleChange("max_image_size_mb", event.target.value)
                    }
                />
            </div>

            <div className="upload-field">
                <label htmlFor="max_document_size_mb">
                    Maximum Document Size (MB)
                </label>

                <input
                    id="max_document_size_mb"
                    type="number"
                    min="1"
                    value={values.max_document_size_mb}
                    onChange={(event) =>
                        handleChange("max_document_size_mb", event.target.value)
                    }
                />
            </div>

            <div className="upload-field">
                <label htmlFor="allowed_file_types">
                    Allowed File Types
                </label>

                <input
                    id="allowed_file_types"
                    type="text"
                    value={values.allowed_file_types}
                    placeholder="pdf,doc,docx,jpg,png"
                    onChange={(event) =>
                        handleChange("allowed_file_types", event.target.value)
                    }
                />

                <small>
                    Separate extensions with commas. Do not include dots.
                </small>
            </div>

            <div className="upload-settings-actions">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Upload Settings"}
                </button>
            </div>

        </div>
    );
}

export default UploadSettings;
