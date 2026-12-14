
import { useEffect, useState } from "react";

import AssignmentForm from "../components/AssignmentForm";
import AssignmentTable from "../components/AssignmentTable";
import "./TeacherAssignmentsPage.css";
import {
    getTeacherAssignments,
    createTeacherAssignment,
    updateTeacherAssignment,
    deleteTeacherAssignment,
    updateTeacherAssignmentStatus,
    type TeacherAssignment,
    type AssignmentInput
} from "../services/assignments.service";

const TeacherAssignmentsPage = () => {
    const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingAssignment, setEditingAssignment] =
        useState<TeacherAssignment | null>(null);

    // Load teacher assignments
    const loadAssignments = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getTeacherAssignments();
            setAssignments(data);
        } catch {
            setError("Failed to load assignments.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadAssignments();
    }, []);

    // Create or update assignment
    const handleSubmit = async (data: AssignmentInput) => {
        try {
            if (editingAssignment) {
                await updateTeacherAssignment(
                    editingAssignment.assignment_id,
                    data
                );
                setSuccess("Assignment updated successfully.");
            } else {
                await createTeacherAssignment(data);
                setSuccess("Assignment created successfully.");
            }

            setShowForm(false);
            setEditingAssignment(null);

            await loadAssignments();
        } catch {
            setError("Failed to save assignment. Please check your data.");
            throw new Error("Assignment save failed");
        }
    };

    // Open edit form
    const handleEdit = (assignment: TeacherAssignment) => {
        setEditingAssignment(assignment);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    // Delete assignment
    const handleDelete = async (assignmentId: number) => {
        try {
            setError("");
            setSuccess("");

            await deleteTeacherAssignment(assignmentId);

            setSuccess("Assignment deleted successfully.");
            await loadAssignments();
        } catch {
            setError("Failed to delete assignment.");
        }
    };

    // Change assignment status
    const handleStatusChange = async (
        assignmentId: number,
        status: "draft" | "published" | "closed"
    ) => {
        try {
            setError("");
            setSuccess("");

            await updateTeacherAssignmentStatus(assignmentId, status);

            setSuccess("Assignment status updated successfully.");
            await loadAssignments();
        } catch {
            setError("Failed to update assignment status.");
            await loadAssignments();
        }
    };

    // View assignment details
    const handleView = (assignmentId: number) => {
        const assignment = assignments.find(
            (item) => item.assignment_id === assignmentId
        );

        if (assignment) {
            window.alert(
                `Assignment: ${assignment.title}\n` +
                `Description: ${assignment.description ?? "No description"}\n` +
                `Instructions: ${assignment.instructions ?? "No instructions"}\n` +
                `Total Marks: ${assignment.total_marks}`
            );
        }
    };

    // Close form
    const handleCancel = () => {
        setShowForm(false);
        setEditingAssignment(null);
    };

    return (
        <div className="teacher-assignments-page">

            <div className="assignment-page-header">
                <div>
                    <h1>Assignment Management</h1>
                    <p>Create and manage your course assignments.</p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setEditingAssignment(null);
                        setShowForm(true);
                        setError("");
                        setSuccess("");
                    }}
                >
                    + Create Assignment
                </button>
            </div>

            <div className="assignment-summary">
                <div className="assignment-summary-card">
                    <h3>Total Assignments</h3>
                    <p>{assignments.length}</p>
                </div>

                <div className="assignment-summary-card">
                    <h3>Published</h3>
                    <p>
                        {assignments.filter(
                            (item) => item.status === "published"
                        ).length}
                    </p>
                </div>

                <div className="assignment-summary-card">
                    <h3>Draft</h3>
                    <p>
                        {assignments.filter(
                            (item) => item.status === "draft"
                        ).length}
                    </p>
                </div>

                <div className="assignment-summary-card">
                    <h3>Closed</h3>
                    <p>
                        {assignments.filter(
                            (item) => item.status === "closed"
                        ).length}
                    </p>
                </div>
            </div>

            {error && (
                <p className="assignment-error">{error}</p>
            )}

            {success && (
                <p className="assignment-success">{success}</p>
            )}

            {showForm && (
                <AssignmentForm
                    initialData={editingAssignment ?? undefined}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                />
            )}

            <div className="assignment-list-section">
                <h2>My Assignments</h2>

                {loading ? (
                    <p>Loading assignments...</p>
                ) : (
                    <AssignmentTable
                        assignments={assignments}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onView={handleView}
                        onStatusChange={handleStatusChange}
                    />
                )}
            </div>

        </div>
    );
};

export default TeacherAssignmentsPage;
