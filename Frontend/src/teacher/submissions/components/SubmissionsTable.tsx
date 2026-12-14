
import type { StudentSubmission } from "../services/submissions.service";
import "./SubmissionsTable.css";
interface SubmissionsTableProps {
    submissions: StudentSubmission[];
    onView: (submissionId: number) => void;
    onGrade: (submissionId: number) => void;
}

const SubmissionsTable = ({
    submissions,
    onView,
    onGrade
}: SubmissionsTableProps) => {

    if (submissions.length === 0) {
        return (
            <div className="submissions-empty">
                <h3>No submissions found</h3>
                <p>Students' submitted assignments will appear here.</p>
            </div>
        );
    }

    return (
        <div className="submissions-table-container">
            <table className="submissions-table">
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Submission ID</th>
                        <th>Student ID</th>
                        <th>Submitted At</th>
                        <th>Marks</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {submissions.map((submission, index) => (
                        <tr key={submission.submission_id}>
                            <td>{index + 1}</td>

                            <td>{submission.submission_id}</td>

                            <td>{submission.student_id}</td>

                            <td>
                                {new Date(
                                    submission.submitted_at
                                ).toLocaleString()}
                            </td>

                            <td>
                                {submission.marks_obtained ?? "Not graded"}
                            </td>

                            <td>
                                <span
                                    className={`submission-status ${submission.status}`}
                                >
                                    {submission.status}
                                </span>
                            </td>

                            <td>
                                <div className="submission-actions">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onView(submission.submission_id)
                                        }
                                    >
                                        View
                                    </button>

                                    {submission.status !== "graded" && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onGrade(submission.submission_id)
                                            }
                                        >
                                            Grade
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default SubmissionsTable;
