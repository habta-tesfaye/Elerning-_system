
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    getTeacherAssignmentById,
    type TeacherAssignment
} from "../services/assignments.service";

import "./AssignmentDetailsPage.css";

const AssignmentDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [assignment, setAssignment] =
        useState<TeacherAssignment | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadAssignment = async () => {
            try {
                if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
                    setError("Invalid assignment ID.");
                    return;
                }

                const data = await getTeacherAssignmentById(Number(id));
                setAssignment(data);
            } catch {
                setError("Failed to load assignment details.");
            } finally {
                setLoading(false);
            }
        };

        void loadAssignment();
    }, [id]);

    if (loading) {
        return <div className="assignment-details-page">Loading assignment...</div>;
    }

    if (error || !assignment) {
        return (
            <div className="assignment-details-page">
                <p className="assignment-details-error">
                    {error || "Assignment not found."}
                </p>

                <button onClick={() => navigate("/teacher/assignments")}>
                    Back to Assignments
                </button>
            </div>
        );
    }

    return (
        <div className="assignment-details-page">
            <div className="assignment-details-header">
                <div>
                    <h1>Assignment Details</h1>
                    <p>View complete assignment information.</p>
                </div>

                <button
                    onClick={() => navigate("/teacher/assignments")}
                >
                    Back to Assignments
                </button>
            </div>

            <div className="assignment-details-card">
                <h2>{assignment.title}</h2>

                <div className="assignment-details-status">
                    <span className={`assignment-status ${assignment.status}`}>
                        {assignment.status}
                    </span>
                </div>

                <div className="assignment-details-grid">
                    <div>
                        <strong>Assignment ID</strong>
                        <p>{assignment.assignment_id}</p>
                    </div>

                    <div>
                        <strong>Course ID</strong>
                        <p>{assignment.course_id}</p>
                    </div>

                    <div>
                        <strong>Total Marks</strong>
                        <p>{assignment.total_marks}</p>
                    </div>

                    <div>
                        <strong>Due Date</strong>
                        <p>
                            {assignment.due_date
                                ? new Date(assignment.due_date).toLocaleDateString()
                                : "No deadline"}
                        </p>
                    </div>

                    <div>
                        <strong>Created Date</strong>
                        <p>
                            {assignment.created_at
                                ? new Date(assignment.created_at).toLocaleDateString()
                                : "Not available"}
                        </p>
                    </div>
                </div>

                <div className="assignment-details-content">
                    <h3>Description</h3>
                    <p>{assignment.description || "No description provided."}</p>

                    <h3>Instructions</h3>
                    <p>{assignment.instructions || "No instructions provided."}</p>

                    <h3>Attachment</h3>

                    {assignment.attachment_url ? (
                        <a
                            href={assignment.attachment_url}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Open Attachment
                        </a>
                    ) : (
                        <p>No attachment available.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AssignmentDetailsPage;
