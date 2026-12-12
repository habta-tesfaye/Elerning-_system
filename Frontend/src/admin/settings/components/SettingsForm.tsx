
import { useEffect, useState } from "react";
import "./SettingsPage.css";
import type {
    SystemSetting,
    CreateSettingData,
    UpdateSettingData
} from "../services/settings.service";

interface SettingsFormProps {
    setting: SystemSetting | null;

    onSubmit: (
        data: CreateSettingData | UpdateSettingData
    ) => Promise<void>;

    onCancel: () => void;
}

function SettingsForm({
    setting,
    onSubmit,
    onCancel
}: SettingsFormProps) {

    const [settingKey, setSettingKey] = useState("");
    const [settingValue, setSettingValue] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(false);

    const isEditing = setting !== null;

    // Load existing setting when editing
    useEffect(() => {

        if (setting) {
            setSettingKey(setting.setting_key);
            setSettingValue(setting.setting_value ?? "");
            setDescription(setting.description ?? "");
        } else {
            setSettingKey("");
            setSettingValue("");
            setDescription("");
        }

    }, [setting]);

    // Submit form
    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!settingKey.trim()) {
            alert("Setting key is required.");
            return;
        }

        try {

            setLoading(true);

            if (isEditing) {

                await onSubmit({
                    setting_value: settingValue,
                    description: description
                } as UpdateSettingData);

            } else {

                await onSubmit({
                    setting_key: settingKey.trim(),
                    setting_value: settingValue,
                    description: description
                } as CreateSettingData);

            }

        } finally {
            setLoading(false);
        }
    }

    return (

        <form
            className="settings-form"
            onSubmit={handleSubmit}
        >

            <h2>
                {isEditing ? "Edit Setting" : "Create New Setting"}
            </h2>

            {/* Setting Key */}
            <div className="form-group">

                <label htmlFor="setting_key">
                    Setting Key
                </label>

                <input
                    id="setting_key"
                    type="text"
                    value={settingKey}
                    onChange={(event) =>
                        setSettingKey(event.target.value)
                    }
                    placeholder="Example: site_name"
                    disabled={isEditing}
                    maxLength={100}
                    required
                />

            </div>

            {/* Setting Value */}
            <div className="form-group">

                <label htmlFor="setting_value">
                    Setting Value
                </label>

                <textarea
                    id="setting_value"
                    value={settingValue}
                    onChange={(event) =>
                        setSettingValue(event.target.value)
                    }
                    placeholder="Enter setting value"
                    rows={4}
                />

            </div>

            {/* Description */}
            <div className="form-group">

                <label htmlFor="description">
                    Description
                </label>

                <textarea
                    id="description"
                    value={description}
                    onChange={(event) =>
                        setDescription(event.target.value)
                    }
                    placeholder="Enter setting description"
                    rows={3}
                    maxLength={255}
                />

            </div>

            {/* Buttons */}
            <div className="settings-form-actions">

                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading
                        ? "Saving..."
                        : isEditing
                            ? "Update Setting"
                            : "Create Setting"}
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>

            </div>

        </form>
    );
}

export default SettingsForm;
