
import type { StudentAssignment } from "../services/assignments.service";
import "./SubmissionStatus.css";

interface SubmissionStatusProps {
    assignment: StudentAssignment;
}

function SubmissionStatus({ assignment }: SubmissionStatusProps) {

    // Check whether the student has submitted.
    const submitted = assignment.submission_id != null;

    // Check whether the teacher has graded the submission.
    const graded = assignment.marks_obtained != null;

    // Determine submission status.
    const status = graded
        ? "Graded"
        : submitted
            ? assignment.submission_status || "Submitted"
            : "Not submitted";

    const statusClass = graded
        ? "graded"
        : submitted
            ? "submitted"
            : "pending";

    // Format status text.
    const formattedStatus = status.replace(/_/g, " ");

    // Format submission date safely.
    const submissionDate = assignment.submitted_at
        ? new Date(assignment.submitted_at).toLocaleString()
        : "Not available";

    // Check whether the submission date is valid.
    const validSubmissionDate =
        assignment.submitted_at &&
        !Number.isNaN(new Date(assignment.submitted_at).getTime());

    return (
        <section className="submission-status-card">

            <div className="submission-status-header">
                <div>
                    <h3>Submission Status</h3>
                    <p>View your assignment submission information.</p>
                </div>

                <span
                    className={`submission-status-badge ${statusClass}`}
                >
                    {formattedStatus}
                </span>
            </div>

            {!submitted ? (
                <div className="submission-empty">
                    <div className="submission-empty-icon">
                        !
                    </div>

                    <h4>Assignment not submitted</h4>

                    <p>
                        You have not submitted this assignment yet.
                        Please submit your work before the due date.
                    </p>
                </div>
            ) : (
                <div className="submission-details">

                    <div className="submission-detail-item">
                        <span>Submission date</span>

                        <strong>
                            {validSubmissionDate
                                ? submissionDate
                                : "Not available"}
                        </strong>
                    </div>

                    <div className="submission-detail-item">
                        <span>Marks obtained</span>

                        <strong>
                            {graded
                                ? `${assignment.marks_obtained} / ${assignment.total_marks}`
                                : "Not graded yet"}
                        </strong>
                    </div>

                    <div className="submission-detail-item">
                        <span>Maximum marks</span>
                        <strong>{assignment.total_marks}</strong>
                    </div>

                    {assignment.answer_text && (
                        <div className="submission-answer">
                            <h4>Your Submitted Answer</h4>
                            <p>{assignment.answer_text}</p>
                        </div>
                    )}

                    {assignment.file_url && (
                        <div className="submission-detail-item">
                            <span>Submitted file</span>

                            <a
                                href={assignment.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View submitted file
                            </a>
                        </div>
                    )}

                    {assignment.teacher_feedback && (
                        <div className="submission-feedback">
                            <h4>Teacher Feedback</h4>
                            <p>{assignment.teacher_feedback}</p>
                        </div>
                    )}

                    {!graded && (
                        <p className="submission-waiting">
                            Your assignment is waiting for teacher grading.
                        </p>
                    )}

                </div>
            )}

        </section>
    );
}

export default SubmissionStatus;
