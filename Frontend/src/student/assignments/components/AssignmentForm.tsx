
import { useState, type FormEvent } from "react";

import {
    submitStudentAssignment,
    type AssignmentSubmission
} from "../services/assignments.service";

import "./AssignmentForm.css";

interface AssignmentFormProps {
    assignmentId: number;
    onSubmitted?: () => void;
}

function AssignmentForm({
    assignmentId,
    onSubmitted
}: AssignmentFormProps) {
    const [answer, setAnswer] = useState("");
    const [fileUrl, setFileUrl] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        // Validate assignment ID.
        if (
            !Number.isInteger(assignmentId) ||
            assignmentId <= 0
        ) {
            setError("Invalid assignment ID.");
            return;
        }

        // Prevent empty submissions.
        if (!answer.trim() && !fileUrl.trim()) {
            setError(
                "Please enter your answer or provide a file URL."
            );
            return;
        }

        // Validate file URL when provided.
        if (fileUrl.trim()) {
            try {
                const parsedUrl = new URL(fileUrl.trim());

                if (
                    parsedUrl.protocol !== "http:" &&
                    parsedUrl.protocol !== "https:"
                ) {
                    setError(
                        "Please provide a valid HTTP or HTTPS file URL."
                    );
                    return;
                }
            } catch {
                setError("Please enter a valid file URL.");
                return;
            }
        }

        const submission: AssignmentSubmission = {
            submission_text: answer.trim(),
            submission_file: fileUrl.trim() || null
        };

        try {
            setLoading(true);

            await submitStudentAssignment(
                assignmentId,
                submission
            );

            setSuccess(
                "Your assignment was submitted successfully."
            );

            setAnswer("");
            setFileUrl("");

            // Refresh assignment details after successful submission.
            onSubmitted?.();

        } catch (err: unknown) {
            console.error("Assignment submission error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to submit your assignment. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="assignment-form-container">

            <div className="assignment-form-heading">
                <h2>Submit Your Assignment</h2>

                <p>
                    Write your answer below or provide a link
                    to your completed assignment file.
                </p>
            </div>

            {error && (
                <div
                    className="assignment-form-message error"
                    role="alert"
                >
                    {error}
                </div>
            )}

            {success && (
                <div
                    className="assignment-form-message success"
                    role="status"
                >
                    {success}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="assignment-form"
            >

                {/* Student answer */}
                <div className="assignment-form-group">
                    <label htmlFor="assignment-answer">
                        Your Answer
                    </label>

                    <textarea
                        id="assignment-answer"
                        value={answer}
                        onChange={(event) =>
                            setAnswer(event.target.value)
                        }
                        placeholder="Write your assignment answer here..."
                        rows={8}
                        disabled={loading}
                    />

                    <small>
                        Explain your answer clearly and include
                        all required information.
                    </small>
                </div>

                {/* File URL */}
                <div className="assignment-form-group">
                    <label htmlFor="assignment-file">
                        Assignment File URL
                    </label>

                    <input
                        id="assignment-file"
                        type="url"
                        value={fileUrl}
                        onChange={(event) =>
                            setFileUrl(event.target.value)
                        }
                        placeholder="https://example.com/my-assignment.pdf"
                        disabled={loading}
                    />

                    <small>
                        Provide a link to your completed file
                        if your assignment is stored online.
                    </small>
                </div>

                {/* Submit button */}
                <div className="assignment-form-actions">
                    <button
                        type="submit"
                        disabled={loading}
                        className="assignment-submit-button"
                    >
                        {loading
                            ? "Submitting..."
                            : "Submit Assignment"}
                    </button>
                </div>

            </form>
        </section>
    );
}

export default AssignmentForm;
