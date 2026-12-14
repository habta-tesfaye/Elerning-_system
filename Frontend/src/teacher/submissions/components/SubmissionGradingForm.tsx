
import { useState } from "react";
import "./SubmissionGradingForm.css";
interface SubmissionGradingFormProps {
    totalMarks: number;
    onSubmit: (marksObtained: number, teacherFeedback: string) => void;
    onCancel: () => void;
    loading?: boolean;
}

const SubmissionGradingForm = ({
    totalMarks,
    onSubmit,
    onCancel,
    loading = false
}: SubmissionGradingFormProps) => {
    const [marksObtained, setMarksObtained] = useState("");
    const [teacherFeedback, setTeacherFeedback] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const marks = Number(marksObtained);

        if (marksObtained.trim() === "" || !Number.isFinite(marks)) {
            setError("Please enter valid marks.");
            return;
        }

        if (marks < 0 || marks > totalMarks) {
            setError(`Marks must be between 0 and ${totalMarks}.`);
            return;
        }

        setError("");
        onSubmit(marks, teacherFeedback);
    };

    return (
        <form className="submission-grading-form" onSubmit={handleSubmit}>
            <h2>Grade Student Submission</h2>

            <div className="form-group">
                <label htmlFor="marksObtained">
                    Marks Obtained (out of {totalMarks})
                </label>

                <input
                    id="marksObtained"
                    type="number"
                    min="0"
                    max={totalMarks}
                    step="0.01"
                    value={marksObtained}
                    onChange={(event) => setMarksObtained(event.target.value)}
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="teacherFeedback">
                    Teacher Feedback
                </label>

                <textarea
                    id="teacherFeedback"
                    rows={4}
                    value={teacherFeedback}
                    onChange={(event) => setTeacherFeedback(event.target.value)}
                    placeholder="Write feedback for the student..."
                />
            </div>

            {error && <p className="form-error">{error}</p>}

            <div className="form-actions">
                <button type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Submit Grade"}
                </button>

                <button type="button" onClick={onCancel} disabled={loading}>
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default SubmissionGradingForm;
