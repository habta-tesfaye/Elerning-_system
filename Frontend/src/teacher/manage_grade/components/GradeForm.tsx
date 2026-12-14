
import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import type { Grade } from "./GradeTable";
import "./GradeForm.css";

interface GradeFormProps {
    grade: Grade | null;
    onSubmit: (grade: Grade) => void;
    onCancel: () => void;
}

function GradeForm({
    grade,
    onSubmit,
    onCancel
}: GradeFormProps) {

    const [formData, setFormData] = useState<Grade>(
        grade ?? {
            grade_id: 0,
            student_id: 0,
            course_id: 0,
            student_email: "",
            course_title: "",
            course_code: "",
            total_marks: 100,
            marks_obtained: 0,
            grade_letter: "",
            feedback: ""
        }
    );

    const handleChange = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]:
                name === "total_marks" ||
                name === "marks_obtained"
                    ? Number(value)
                    : value
        }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (
            formData.total_marks <= 0 ||
            formData.marks_obtained < 0 ||
            formData.marks_obtained > formData.total_marks
        ) {
            alert("Please enter valid marks.");
            return;
        }

        onSubmit(formData);
    };

    return (
        <div className="grade-form-container">
            <form className="grade-form" onSubmit={handleSubmit}>

                <h2>{grade ? "Update Grade" : "Add Grade"}</h2>

                <label>Student Email</label>
                <input
                    name="student_email"
                    value={formData.student_email}
                    onChange={handleChange}
                    required
                />

                <label>Course Title</label>
                <input
                    name="course_title"
                    value={formData.course_title}
                    onChange={handleChange}
                    required
                />

                <label>Total Marks</label>
                <input
                    type="number"
                    name="total_marks"
                    value={formData.total_marks}
                    onChange={handleChange}
                    min="1"
                    required
                />

                <label>Obtained Marks</label>
                <input
                    type="number"
                    name="marks_obtained"
                    value={formData.marks_obtained}
                    onChange={handleChange}
                    min="0"
                    required
                />

                <label>Grade Letter</label>
                <input
                    name="grade_letter"
                    value={formData.grade_letter}
                    onChange={handleChange}
                    placeholder="A, B, C, D, F"
                    required
                />

                <label>Feedback</label>
                <textarea
                    name="feedback"
                    value={formData.feedback ?? ""}
                    onChange={handleChange}
                />

                <div className="grade-form-actions">
                    <button type="submit" className="grade-save-btn">
                        Save Grade
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="grade-cancel-btn"
                    >
                        Cancel
                    </button>
                </div>

            </form>
        </div>
    );
}

export default GradeForm;
