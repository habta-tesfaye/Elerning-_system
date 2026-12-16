
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import StudentLayout from "../../components/StudentLayout";
import SubmissionStatus from "../components/SubmissionStatus";

import {
    getStudentAssignmentById,
    type StudentAssignment
} from "../services/assignments.service";

import "./AssignmentDetailsPage.css";

function AssignmentDetailsPage() {
    const { id } = useParams<{ id: string }>();

    const [assignment, setAssignment] =
        useState<StudentAssignment | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load assignment details from the backend.
    const loadAssignment = useCallback(async () => {
        const assignmentId = Number(id);

        if (!id || !Number.isInteger(assignmentId) || assignmentId <= 0) {
            setAssignment(null);
            setError("Invalid assignment ID.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const data = await getStudentAssignmentById(assignmentId);

            setAssignment(data);
        } catch (err: unknown) {
            console.error("Assignment details error:", err);

            setAssignment(null);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load assignment details. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        void loadAssignment();
    }, [loadAssignment]);

    return (
        <StudentLayout>
            <main className="assignment-details-page">

                {/* Navigation */}
                <div className="assignment-details-navigation">
                    <Link to="/student/assignments">
                        ← Back to Assignments
                    </Link>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="assignment-details-loading">
                        <p>Loading assignment details...</p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="assignment-details-error" role="alert">
                        <h3>Unable to Load Assignment</h3>

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => void loadAssignment()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Assignment information */}
                {!loading && !error && assignment && (
                    <>
                        <header className="assignment-details-header">
                            <div>
                                <span className="assignment-details-label">
                                    ASSIGNMENT DETAILS
                                </span>

                                <h1>{assignment.title}</h1>

                                <p>
                                    {assignment.course_code || "Course"}
                                    {" - "}
                                    {assignment.course_title || "Course information unavailable"}
                                </p>
                            </div>

                            <span className="assignment-details-marks">
                                {assignment.total_marks} Marks
                            </span>
                        </header>

                        {/* Assignment information */}
                        <section className="assignment-details-card">
                            <h2>Assignment Information</h2>

                            <div className="assignment-details-grid">

                                <div>
                                    <span>Assignment ID</span>
                                    <strong>{assignment.assignment_id}</strong>
                                </div>

                                <div>
                                    <span>Course</span>
                                    <strong>
                                        {assignment.course_title || "Not available"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Course Code</span>
                                    <strong>
                                        {assignment.course_code || "Not available"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Total Marks</span>
                                    <strong>{assignment.total_marks}</strong>
                                </div>

                                <div>
                                    <span>Due Date</span>
                                    <strong>
                                        {assignment.due_date
                                            ? new Date(
                                                assignment.due_date
                                            ).toLocaleString()
                                            : "No due date"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Assignment Status</span>
                                    <strong>
                                        {assignment.assignment_status || "Not available"}
                                    </strong>
                                </div>

                            </div>

                            {/* Description */}
                            <div className="assignment-details-description">
                                <h3>Description</h3>

                                <p>
                                    {assignment.description ||
                                        "No assignment description provided."}
                                </p>
                            </div>

                            {/* Instructions */}
                            <div className="assignment-details-instructions">
                                <h3>Instructions</h3>

                                <p>
                                    {assignment.instructions ||
                                        "No additional instructions provided."}
                                </p>
                            </div>
                        </section>

                        {/* Submission information */}
                        <section className="assignment-details-submission">
                            <SubmissionStatus assignment={assignment} />
                        </section>

                        {/* Submission button */}
                        {assignment.submission_id == null && (
                            <div className="assignment-details-actions">
                                <Link
                                    to={`/student/assignments/${assignment.assignment_id}/submit`}
                                    className="assignment-start-button"
                                >
                                    Submit Assignment
                                </Link>
                            </div>
                        )}

                        {/* Already submitted */}
                        {assignment.submission_id != null && (
                            <div className="assignment-details-submission-message">
                                <p>
                                    You have already submitted this assignment.
                                    Check your submission status and teacher feedback above.
                                </p>
                            </div>
                        )}
                    </>
                )}

            </main>
        </StudentLayout>
    );
}

export default AssignmentDetailsPage;
