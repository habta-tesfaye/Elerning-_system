
import type { TeacherAssignment } from "../services/assignments.service";

interface AssignmentTableProps {
    assignments: TeacherAssignment[];
    onEdit: (assignment: TeacherAssignment) => void;
    onDelete: (assignmentId: number) => void;
    onView: (assignmentId: number) => void;
    onStatusChange: (
        assignmentId: number,
        status: "draft" | "published" | "closed"
    ) => void;
}

const AssignmentTable = ({
    assignments,
    onEdit,
    onDelete,
    onView,
    onStatusChange
}: AssignmentTableProps) => {
    if (assignments.length === 0) {
        return (
            <div className="assignment-empty">
                <h3>No assignments found</h3>
                <p>Create your first assignment to get started.</p>
            </div>
        );
    }

    return (
        <div className="assignment-table-container">
            <table className="assignment-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Assignment Title</th>
                        <th>Course</th>
                        <th>Total Marks</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {assignments.map((assignment, index) => (
                        <tr key={assignment.assignment_id}>
                            <td>{index + 1}</td>

                            <td>{assignment.title}</td>

                            <td>{assignment.course_id}</td>

                            <td>{assignment.total_marks}</td>

                            <td>
                                {assignment.due_date
                                    ? new Date(
                                        assignment.due_date
                                    ).toLocaleDateString()
                                    : "No deadline"}
                            </td>

                            <td>
                                <span
                                    className={`assignment-status ${assignment.status}`}
                                >
                                    {assignment.status}
                                </span>
                            </td>

                            <td>
                                <div className="assignment-actions">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onView(assignment.assignment_id)
                                        }
                                    >
                                        View
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => onEdit(assignment)}
                                    >
                                        Edit
                                    </button>

                                    <select
                                        value={assignment.status}
                                        onChange={(event) =>
                                            onStatusChange(
                                                assignment.assignment_id,
                                                event.target.value as
                                                    "draft" | "published" | "closed"
                                            )
                                        }
                                        aria-label="Change assignment status"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="published">Published</option>
                                        <option value="closed">Closed</option>
                                    </select>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (
                                                window.confirm(
                                                    "Are you sure you want to delete this assignment?"
                                                )
                                            ) {
                                                onDelete(
                                                    assignment.assignment_id
                                                );
                                            }
                                        }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AssignmentTable;
