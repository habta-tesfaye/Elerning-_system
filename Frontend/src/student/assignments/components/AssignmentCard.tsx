
import { Link } from "react-router-dom";

import type { StudentAssignment } from "../services/assignments.service";

import "./AssignmentCard.css";

interface AssignmentCardProps {
    assignment: StudentAssignment;
}

function AssignmentCard({ assignment }: AssignmentCardProps) {

    // Check submission status.
    const isSubmitted = assignment.submission_id != null;

    // Check grading status.
    const isGraded = assignment.marks_obtained != null;

    // Determine the displayed status.
    const status = isGraded
        ? "Graded"
        : isSubmitted
            ? assignment.submission_status || "Submitted"
            : "Not submitted";

    const statusClass = isGraded
        ? "graded"
        : isSubmitted
            ? "submitted"
            : "pending";

    // Format due date.
    const dueDate = assignment.due_date
        ? new Date(assignment.due_date).toLocaleDateString()
        : "No due date";

    return (
        <article className="assignment-card">

            {/* Course and submission status */}
            <div className="assignment-card-top">
                <span className="assignment-course">
                    {assignment.course_code || "Course"}
                </span>

                <span className={`assignment-status ${statusClass}`}>
                    {status}
                </span>
            </div>

            {/* Assignment title */}
            <h3>{assignment.title}</h3>

            {/* Description */}
            <p className="assignment-description">
                {assignment.description ||
                    "No description provided."}
            </p>

            {/* Assignment information */}
            <div className="assignment-information">

                <div>
                    <span>Course</span>

                    <strong>
                        {assignment.course_title || "Not available"}
                    </strong>
                </div>

                <div>
                    <span>Total marks</span>

                    <strong>{assignment.total_marks}</strong>
                </div>

                <div>
                    <span>Due date</span>

                    <strong>{dueDate}</strong>
                </div>

            </div>

            {/* Submission information */}
            {isSubmitted && (
                <div className="assignment-submission-info">

                    <p>
                        Submitted:{" "}
                        {assignment.submitted_at
                            ? new Date(
                                assignment.submitted_at
                            ).toLocaleDateString()
                            : "Date unavailable"}
                    </p>

                    {isGraded && (
                        <p>
                            Marks obtained:{" "}
                            {assignment.marks_obtained}
                            {" / "}
                            {assignment.total_marks}
                        </p>
                    )}

                    {!isGraded && (
                        <p>Waiting for teacher grading.</p>
                    )}

                    {assignment.teacher_feedback && (
                        <p>
                            Teacher feedback:{" "}
                            {assignment.teacher_feedback}
                        </p>
                    )}

                </div>
            )}

            {/* View details */}
            <Link
                to={`/student/assignments/${assignment.assignment_id}`}
                className="assignment-view-button"
            >
                View Assignment
            </Link>

        </article>
    );
}

export default AssignmentCard;
