
import { useEffect, useState } from "react";

import {
    getAllSettings,
    createSetting,
    updateSetting
} from "../services/settings.service";

import "./LearningSettings.css";

interface LearningValues {
    course_approval: boolean;
    assignment_submission: boolean;
    max_assignments_per_course: string;
    allow_late_submissions: boolean;
    default_course_duration: string;
    student_enrollment: boolean;
}

const defaultValues: LearningValues = {
    course_approval: true,
    assignment_submission: true,
    max_assignments_per_course: "10",
    allow_late_submissions: false,
    default_course_duration: "12",
    student_enrollment: true
};

function LearningSettings() {

    const [values, setValues] =
        useState<LearningValues>(defaultValues);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ==================================
    // LOAD LEARNING SETTINGS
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
                    course_approval:
                        getValue("course_approval", "true") === "true",

                    assignment_submission:
                        getValue("assignment_submission", "true") === "true",

                    max_assignments_per_course:
                        getValue("max_assignments_per_course", "10"),

                    allow_late_submissions:
                        getValue("allow_late_submissions", "false") === "true",

                    default_course_duration:
                        getValue("default_course_duration", "12"),

                    student_enrollment:
                        getValue("student_enrollment", "true") === "true"
                });

            } catch (err) {

                console.error(err);
                setError("Failed to load learning settings.");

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
        field: keyof LearningValues,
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
    // SAVE LEARNING SETTINGS
    // ==================================
    async function handleSave() {

        const maxAssignments =
            Number(values.max_assignments_per_course);

        const duration =
            Number(values.default_course_duration);

        if (
            !Number.isInteger(maxAssignments) ||
            maxAssignments < 1 ||
            maxAssignments > 100
        ) {
            setError("Assignments must be between 1 and 100.");
            return;
        }

        if (
            !Number.isInteger(duration) ||
            duration < 1 ||
            duration > 52
        ) {
            setError("Course duration must be between 1 and 52 weeks.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {

            const existingSettings = await getAllSettings();

            const settingsToSave = [
                {
                    key: "course_approval",
                    value: String(values.course_approval),
                    description: "Require admin approval for courses."
                },
                {
                    key: "assignment_submission",
                    value: String(values.assignment_submission),
                    description: "Enable assignment submissions."
                },
                {
                    key: "max_assignments_per_course",
                    value: values.max_assignments_per_course,
                    description: "Maximum assignments allowed per course."
                },
                {
                    key: "allow_late_submissions",
                    value: String(values.allow_late_submissions),
                    description: "Allow students to submit assignments late."
                },
                {
                    key: "default_course_duration",
                    value: values.default_course_duration,
                    description: "Default course duration in weeks."
                },
                {
                    key: "student_enrollment",
                    value: String(values.student_enrollment),
                    description: "Allow students to enroll in courses."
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

            setSuccess("Learning settings saved successfully!");

        } catch (err) {

            console.error(err);
            setError("Failed to save learning settings.");

        } finally {

            setSaving(false);

        }
    }

    // ==================================
    // LOADING
    // ==================================
    if (loading) {
        return <p>Loading learning settings...</p>;
    }

    // ==================================
    // PAGE UI
    // ==================================
    return (

        <div className="learning-settings">

            <div className="learning-settings-heading">

                <h2>Learning Settings</h2>

                <p>
                    Configure courses, assignments and student enrollment.
                </p>

            </div>

            {error && (
                <div className="learning-message error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="learning-message success-message">
                    {success}
                </div>
            )}

            {/* COURSE APPROVAL */}
            <div className="learning-option">

                <div>
                    <h3>Course Approval</h3>
                    <p>Require administrator approval before courses are published.</p>
                </div>

                <button
                    type="button"
                    className={`learning-toggle ${
                        values.course_approval ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange("course_approval", !values.course_approval)
                    }
                    aria-pressed={values.course_approval}
                >
                    {values.course_approval ? "ON" : "OFF"}
                </button>

            </div>

            {/* ASSIGNMENT SUBMISSION */}
            <div className="learning-option">

                <div>
                    <h3>Assignment Submission</h3>
                    <p>Allow students to submit course assignments.</p>
                </div>

                <button
                    type="button"
                    className={`learning-toggle ${
                        values.assignment_submission ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange(
                            "assignment_submission",
                            !values.assignment_submission
                        )
                    }
                    aria-pressed={values.assignment_submission}
                >
                    {values.assignment_submission ? "ON" : "OFF"}
                </button>

            </div>

            {/* MAXIMUM ASSIGNMENTS */}
            <div className="learning-field">

                <label htmlFor="max_assignments_per_course">
                    Maximum Assignments Per Course
                </label>

                <input
                    id="max_assignments_per_course"
                    type="number"
                    min="1"
                    max="100"
                    value={values.max_assignments_per_course}
                    onChange={(event) =>
                        handleChange(
                            "max_assignments_per_course",
                            event.target.value
                        )
                    }
                />

            </div>

            {/* LATE SUBMISSIONS */}
            <div className="learning-option">

                <div>
                    <h3>Late Assignment Submissions</h3>
                    <p>Allow students to submit assignments after the deadline.</p>
                </div>

                <button
                    type="button"
                    className={`learning-toggle ${
                        values.allow_late_submissions ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange(
                            "allow_late_submissions",
                            !values.allow_late_submissions
                        )
                    }
                    aria-pressed={values.allow_late_submissions}
                >
                    {values.allow_late_submissions ? "ON" : "OFF"}
                </button>

            </div>

            {/* COURSE DURATION */}
            <div className="learning-field">

                <label htmlFor="default_course_duration">
                    Default Course Duration (Weeks)
                </label>

                <input
                    id="default_course_duration"
                    type="number"
                    min="1"
                    max="52"
                    value={values.default_course_duration}
                    onChange={(event) =>
                        handleChange(
                            "default_course_duration",
                            event.target.value
                        )
                    }
                />

            </div>

            {/* STUDENT ENROLLMENT */}
            <div className="learning-option">

                <div>
                    <h3>Student Course Enrollment</h3>
                    <p>Allow students to enroll in available courses.</p>
                </div>

                <button
                    type="button"
                    className={`learning-toggle ${
                        values.student_enrollment ? "active" : ""
                    }`}
                    onClick={() =>
                        handleChange(
                            "student_enrollment",
                            !values.student_enrollment
                        )
                    }
                    aria-pressed={values.student_enrollment}
                >
                    {values.student_enrollment ? "ON" : "OFF"}
                </button>

            </div>

            {/* SAVE BUTTON */}
            <div className="learning-settings-actions">

                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Learning Settings"}
                </button>

            </div>

        </div>
    );
}

export default LearningSettings;
