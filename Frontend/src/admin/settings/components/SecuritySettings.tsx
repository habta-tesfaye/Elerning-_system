
import { useEffect, useState } from "react";

import {
    getAllSettings,
    createSetting,
    updateSetting
} from "../services/settings.service";

import "./SecuritySettings.css";

interface SecurityValues {
    password_min_length: string;
    max_login_attempts: string;
    session_timeout: string;
    strong_password: boolean;
    account_lockout: boolean;
}

const defaultValues: SecurityValues = {
    password_min_length: "8",
    max_login_attempts: "5",
    session_timeout: "30",
    strong_password: true,
    account_lockout: true
};

function SecuritySettings() {

    const [values, setValues] =
        useState<SecurityValues>(defaultValues);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ==================================
    // LOAD SECURITY SETTINGS
    // ==================================
    useEffect(() => {

        async function loadSettings() {

            try {

                const settings = await getAllSettings();

                function getValue(key: string, fallback: string) {
                    return settings.find(
                        (setting) => setting.setting_key === key
                    )?.setting_value ?? fallback;
                }

                setValues({
                    password_min_length: getValue(
                        "password_min_length", "8"
                    ),

                    max_login_attempts: getValue(
                        "max_login_attempts", "5"
                    ),

                    session_timeout: getValue(
                        "session_timeout", "30"
                    ),

                    strong_password:
                        getValue("strong_password", "true") === "true",

                    account_lockout:
                        getValue("account_lockout", "true") === "true"
                });

            } catch (err) {

                console.error(err);
                setError("Failed to load security settings.");

            } finally {

                setLoading(false);

            }
        }

        void loadSettings();

    }, []);

    // ==================================
    // HANDLE INPUT CHANGE
    // ==================================
    function handleChange(
        field: keyof SecurityValues,
        value: string | boolean
    ) {

        setValues((previous) => ({
            ...previous,
            [field]: value
        }));

        setError("");
        setSuccess("");
    }

    // ==================================
    // SAVE SECURITY SETTINGS
    // ==================================
    async function handleSave() {

        const minLength = Number(values.password_min_length);
        const attempts = Number(values.max_login_attempts);
        const timeout = Number(values.session_timeout);

        if (!Number.isInteger(minLength) || minLength < 6 || minLength > 32) {
            setError("Password length must be between 6 and 32.");
            return;
        }

        if (!Number.isInteger(attempts) || attempts < 1 || attempts > 20) {
            setError("Login attempts must be between 1 and 20.");
            return;
        }

        if (!Number.isInteger(timeout) || timeout < 5 || timeout > 1440) {
            setError("Session timeout must be between 5 and 1440 minutes.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {

            const existingSettings = await getAllSettings();

            const settingsToSave = [
                {
                    key: "password_min_length",
                    value: values.password_min_length,
                    description: "Minimum required password length."
                },
                {
                    key: "max_login_attempts",
                    value: values.max_login_attempts,
                    description: "Maximum allowed login attempts."
                },
                {
                    key: "session_timeout",
                    value: values.session_timeout,
                    description: "User session timeout in minutes."
                },
                {
                    key: "strong_password",
                    value: String(values.strong_password),
                    description: "Require strong passwords."
                },
                {
                    key: "account_lockout",
                    value: String(values.account_lockout),
                    description: "Enable account lockout after failed logins."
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

            setSuccess("Security settings saved successfully!");

        } catch (err) {

            console.error(err);
            setError("Failed to save security settings.");

        } finally {

            setSaving(false);

        }
    }

    if (loading) {
        return <p>Loading security settings...</p>;
    }

    return (

        <div className="security-settings">

            <div className="security-settings-heading">
                <h2>Security Settings</h2>
                <p>Configure password and account security options.</p>
            </div>

            {error && (
                <div className="security-message error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="security-message success-message">
                    {success}
                </div>
            )}

            {/* PASSWORD LENGTH */}
            <div className="security-field">
                <label htmlFor="password_min_length">
                    Minimum Password Length
                </label>

                <input
                    id="password_min_length"
                    type="number"
                    min="6"
                    max="32"
                    value={values.password_min_length}
                    onChange={(event) =>
                        handleChange("password_min_length", event.target.value)
                    }
                />

                <small>Choose a value between 6 and 32 characters.</small>
            </div>

            {/* LOGIN ATTEMPTS */}
            <div className="security-field">
                <label htmlFor="max_login_attempts">
                    Maximum Login Attempts
                </label>

                <input
                    id="max_login_attempts"
                    type="number"
                    min="1"
                    max="20"
                    value={values.max_login_attempts}
                    onChange={(event) =>
                        handleChange("max_login_attempts", event.target.value)
                    }
                />

                <small>Maximum failed login attempts allowed.</small>
            </div>

            {/* SESSION TIMEOUT */}
            <div className="security-field">
                <label htmlFor="session_timeout">
                    Session Timeout (Minutes)
                </label>

                <input
                    id="session_timeout"
                    type="number"
                    min="5"
                    max="1440"
                    value={values.session_timeout}
                    onChange={(event) =>
                        handleChange("session_timeout", event.target.value)
                    }
                />

                <small>Time before a user session expires.</small>
            </div>

            {/* STRONG PASSWORD */}
            <div className="security-option">
                <div>
                    <h3>Strong Password Requirement</h3>
                    <p>Require stronger passwords for user accounts.</p>
                </div>

                <button
                    type="button"
                    className={`security-toggle ${
                        values.strong_password ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange("strong_password", !values.strong_password)
                    }
                    aria-pressed={values.strong_password}
                >
                    {values.strong_password ? "ON" : "OFF"}
                </button>
            </div>

            {/* ACCOUNT LOCKOUT */}
            <div className="security-option">
                <div>
                    <h3>Account Lockout</h3>
                    <p>Enable account lockout after failed login attempts.</p>
                </div>

                <button
                    type="button"
                    className={`security-toggle ${
                        values.account_lockout ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange("account_lockout", !values.account_lockout)
                    }
                    aria-pressed={values.account_lockout}
                >
                    {values.account_lockout ? "ON" : "OFF"}
                </button>
            </div>

            {/* SAVE BUTTON */}
            <div className="security-settings-actions">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Security Settings"}
                </button>
            </div>

        </div>
    );
}

export default SecuritySettings;
