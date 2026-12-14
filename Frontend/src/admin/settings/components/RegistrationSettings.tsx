
import { useEffect, useState } from "react";
import "./RegistrationSettings.css";
import {
    getAllSettings,
    createSetting,
    updateSetting
} from "../services/settings.service";

import "./RegistrationSettings.css";

interface RegistrationValues {
    student_registration: boolean;
    teacher_registration: boolean;
}

const defaultValues: RegistrationValues = {
    student_registration: true,
    teacher_registration: true
};

function RegistrationSettings() {

    const [values, setValues] =
        useState<RegistrationValues>(defaultValues);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ==================================
    // LOAD REGISTRATION SETTINGS
    // ==================================
    useEffect(() => {

        async function loadSettings() {

            try {

                const settings = await getAllSettings();

                const studentSetting = settings.find(
                    (setting) =>
                        setting.setting_key === "student_registration"
                );

                const teacherSetting = settings.find(
                    (setting) =>
                        setting.setting_key === "teacher_registration"
                );

                setValues({
                    student_registration:
                        studentSetting?.setting_value !== "false",

                    teacher_registration:
                        teacherSetting?.setting_value !== "false"
                });

            } catch (err) {

                console.error(err);
                setError("Failed to load registration settings.");

            } finally {

                setLoading(false);

            }
        }

        void loadSettings();

    }, []);

    // ==================================
    // HANDLE TOGGLE
    // ==================================
    function handleToggle(field: keyof RegistrationValues) {

        setValues((previous) => ({
            ...previous,
            [field]: !previous[field]
        }));

        setSuccess("");
        setError("");
    }

    // ==================================
    // SAVE REGISTRATION SETTINGS
    // ==================================
    async function handleSave() {

        setSaving(true);
        setError("");
        setSuccess("");

        try {

            const existingSettings = await getAllSettings();

            const settingsToSave = [
                {
                    key: "student_registration",
                    value: String(values.student_registration),
                    description: "Enable or disable student registration."
                },
                {
                    key: "teacher_registration",
                    value: String(values.teacher_registration),
                    description: "Enable or disable teacher registration."
                }
            ];

            for (const item of settingsToSave) {

                const existingSetting = existingSettings.find(
                    (setting) => setting.setting_key === item.key
                );

                if (existingSetting) {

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

            setSuccess("Registration settings saved successfully!");

        } catch (err) {

            console.error(err);
            setError("Failed to save registration settings.");

        } finally {

            setSaving(false);

        }
    }

    if (loading) {
        return <p>Loading registration settings...</p>;
    }

    return (

        <div className="registration-settings">

            <div className="registration-settings-heading">

                <h2>Registration Settings</h2>

                <p>
                    Control who can register on your E-learning platform.
                </p>

            </div>

            {error && (
                <div className="registration-message error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="registration-message success-message">
                    {success}
                </div>
            )}

            {/* STUDENT REGISTRATION */}
            <div className="registration-option">

                <div className="registration-option-info">

                    <h3>Student Registration</h3>

                    <p>
                        Allow new students to create accounts.
                    </p>

                </div>

                <button
                    type="button"
                    className={`registration-toggle ${
                        values.student_registration ? "active" : ""
                    }`}
                    onClick={() => handleToggle("student_registration")}
                    aria-pressed={values.student_registration}
                >
                    {values.student_registration ? "ON" : "OFF"}
                </button>

            </div>

            {/* TEACHER REGISTRATION */}
            <div className="registration-option">

                <div className="registration-option-info">

                    <h3>Teacher Registration</h3>

                    <p>
                        Allow new teachers to create accounts.
                    </p>

                </div>

                <button
                    type="button"
                    className={`registration-toggle ${
                        values.teacher_registration ? "active" : ""
                    }`}
                    onClick={() => handleToggle("teacher_registration")}
                    aria-pressed={values.teacher_registration}
                >
                    {values.teacher_registration ? "ON" : "OFF"}
                </button>

            </div>

            {/* SAVE BUTTON */}
            <div className="registration-settings-actions">

                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Registration Settings"}
                </button>

            </div>

        </div>
    );
}

export default RegistrationSettings;
