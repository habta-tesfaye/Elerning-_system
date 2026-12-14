
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AssignmentForm from "../components/AssignmentForm";

import {
    getTeacherAssignmentById,
    updateTeacherAssignment,
    type TeacherAssignment,
    type AssignmentInput
} from "../services/assignments.service";

import "./TeacherAssignmentsPage.css";

const EditAssignmentPage = () => {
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
                setError("Failed to load assignment.");
            } finally {
                setLoading(false);
            }
        };

        void loadAssignment();
    }, [id]);

    const handleSubmit = async (data: AssignmentInput) => {
        if (!id) return;

        await updateTeacherAssignment(Number(id), data);

        navigate("/teacher/assignments");
    };

    if (loading) {
        return <div className="teacher-assignments-page">Loading assignment...</div>;
    }

    if (error || !assignment) {
        return (
            <div className="teacher-assignments-page">
                <p className="assignment-error">
                    {error || "Assignment not found."}
                </p>

                <button onClick={() => navigate("/teacher/assignments")}>
                    Back to Assignments
                </button>
            </div>
        );
    }

    return (
        <div className="teacher-assignments-page">
            <div className="assignment-page-header">
                <div>
                    <h1>Edit Assignment</h1>
                    <p>Update your assignment information.</p>
                </div>
            </div>

            <AssignmentForm
                initialData={assignment}
                onSubmit={handleSubmit}
                onCancel={() => navigate("/teacher/assignments")}
            />
        </div>
    );
};

export default EditAssignmentPage;
