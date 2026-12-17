
import { useEffect, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { Save, X, GraduationCap, Award } from "lucide-react";

import type { Grade } from "./GradeTable";
import "./GradeForm.css";

interface GradeFormProps {
    grade: Grade | null;
    courseId: number;
    saving: boolean;
    onSubmit: (grade: Grade) => Promise<void>;
    onCancel: () => void;
}

const calculateGrade = (
    obtained: number,
    total: number
): string => {
    if (
        total <= 0 ||
        obtained < 0 ||
        obtained > total
    ) {
        return "";
    }

    const percentage = (obtained / total) * 100;

    if (percentage >= 90) return "A";
    if (percentage >= 80) return "B";
    if (percentage >= 70) return "C";
    if (percentage >= 60) return "D";

    return "F";
};

const feedbackOptions = [
    "Excellent work! Outstanding performance.",
    "Very good work! Keep it up.",
    "Good work! You are making progress.",
    "Satisfactory performance. Keep improving.",
    "Needs improvement. More practice is required.",
    "Poor performance. Please work harder."
];

const createEmptyGrade = (courseId: number): Grade => ({
    grade_id: 0,
    student_id: 0,
    course_id: courseId,
    student_email: "",
    course_title: "",
    course_code: "",
    total_marks: 100,
    marks_obtained: 0,
    grade_letter: null,
    feedback: ""
});

function GradeForm({
    grade,
    courseId,
    saving,
    onSubmit,
    onCancel
}: GradeFormProps) {
    const [formData, setFormData] = useState<Grade>(
        grade ?? createEmptyGrade(courseId)
    );

    useEffect(() => {
        setFormData(grade ?? createEmptyGrade(courseId));
    }, [grade, courseId]);

    const calculatedGrade = calculateGrade(
        Number(formData.marks_obtained),
        Number(formData.total_marks)
    );

    const percentage =
        formData.total_marks > 0
            ? (Number(formData.marks_obtained) /
                Number(formData.total_marks)) * 100
            : 0;

    const handleChange = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]:
                name === "student_id" ||
                name === "course_id" ||
                name === "total_marks" ||
                name === "marks_obtained"
                    ? Number(value)
                    : value
        }));
    };

    const handleFeedbackSuggestion = (
        event: ChangeEvent<HTMLSelectElement>
    ) => {
        setFormData((previous) => ({
            ...previous,
            feedback: event.target.value
        }));
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (
            formData.student_id <= 0 ||
            formData.course_id <= 0
        ) {
            alert("Please enter a valid Student ID and Course ID.");
            return;
        }

        if (
            formData.total_marks <= 0 ||
            formData.marks_obtained < 0 ||
            formData.marks_obtained > formData.total_marks
        ) {
            alert("Obtained marks cannot exceed total marks.");
            return;
        }

        if (!calculatedGrade) {
            alert("Please enter valid marks.");
            return;
        }

        // Send marks and feedback.
        // Backend calculates and saves the official letter grade.
        await onSubmit({
            ...formData,
            grade_letter: null
        });
    };

    return (
        <div className="grade-form-container">
            <form className="grade-form" onSubmit={handleSubmit}>

                <div className="grade-form-header">
                    <div className="grade-form-icon">
                        {grade ? (
                            <Award size={26} />
                        ) : (
                            <GraduationCap size={26} />
                        )}
                    </div>

                    <div>
                        <h2>
                            {grade ? "Update Student Grade" : "Add New Grade"}
                        </h2>

                        <p>
                            Enter student marks. The system automatically
                            calculates and saves the letter grade.
                        </p>
                    </div>
                </div>

                {grade?.student_email && (
                    <div className="grade-form-field">
                        <label>Student Email</label>
                        <input
                            value={formData.student_email}
                            readOnly
                        />
                    </div>
                )}

                <div className="grade-form-grid">

                    <div className="grade-form-field">
                        <label htmlFor="student_id">Student ID</label>

                        <input
                            id="student_id"
                            type="number"
                            name="student_id"
                            value={formData.student_id || ""}
                            onChange={handleChange}
                            min="1"
                            placeholder="Enter student ID"
                            required
                            disabled={Boolean(grade) || saving}
                        />
                    </div>

                    <div className="grade-form-field">
                        <label htmlFor="course_id">Course ID</label>

                        <input
                            id="course_id"
                            type="number"
                            name="course_id"
                            value={formData.course_id}
                            onChange={handleChange}
                            min="1"
                            required
                            disabled={Boolean(grade) || saving}
                        />
                    </div>

                    <div className="grade-form-field">
                        <label htmlFor="total_marks">Total Marks</label>

                        <input
                            id="total_marks"
                            type="number"
                            name="total_marks"
                            value={formData.total_marks}
                            onChange={handleChange}
                            min="1"
                            required
                            disabled={saving}
                        />
                    </div>

                    <div className="grade-form-field">
                        <label htmlFor="marks_obtained">
                            Obtained Marks
                        </label>

                        <input
                            id="marks_obtained"
                            type="number"
                            name="marks_obtained"
                            value={formData.marks_obtained}
                            onChange={handleChange}
                            min="0"
                            max={formData.total_marks}
                            required
                            disabled={saving}
                        />
                    </div>

                </div>

                <div className="grade-result-card">
                    <div className="grade-result-icon">
                        <Award size={25} />
                    </div>

                    <div className="grade-result-info">
                        <span>Automatically Calculated Grade</span>
                        <strong>{calculatedGrade || "—"}</strong>
                    </div>

                    <div className="grade-percentage">
                        <strong>{percentage.toFixed(1)}%</strong>
                        <span>Percentage</span>
                    </div>
                </div>

                <div className="grade-form-field">
                    <label htmlFor="feedback-suggestion">
                        Feedback Suggestions
                    </label>

                    <select
                        id="feedback-suggestion"
                        value=""
                        onChange={handleFeedbackSuggestion}
                        disabled={saving}
                    >
                        <option value="" disabled>
                            Choose a feedback suggestion
                        </option>

                        {feedbackOptions.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="grade-form-field">
                    <label htmlFor="feedback">Teacher Feedback</label>

                    <textarea
                        id="feedback"
                        name="feedback"
                        value={formData.feedback ?? ""}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Write feedback for the student..."
                        disabled={saving}
                    />
                </div>

                <div className="grade-form-actions">

                    <button
                        type="submit"
                        className="grade-save-btn"
                        disabled={saving || !calculatedGrade}
                    >
                        <Save size={18} />

                        {saving
                            ? "Saving..."
                            : grade
                                ? "Update Grade"
                                : "Save Grade"}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="grade-cancel-btn"
                        disabled={saving}
                    >
                        <X size={18} />
                        Cancel
                    </button>

                </div>

            </form>
        </div>
    );
}

export default GradeForm;
