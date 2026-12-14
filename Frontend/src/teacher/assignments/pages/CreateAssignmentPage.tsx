
import { useNavigate } from "react-router-dom";
import AssignmentForm from "../components/AssignmentForm";
import {
    createTeacherAssignment,
    type AssignmentInput
} from "../services/assignments.service";

import "./TeacherAssignmentsPage.css";

const CreateAssignmentPage = () => {
    const navigate = useNavigate();

    const handleSubmit = async (data: AssignmentInput) => {
        await createTeacherAssignment(data);
        navigate("/teacher/assignments");
    };

    return (
        <div className="teacher-assignments-page">
            <div className="assignment-page-header">
                <div>
                    <h1>Create Assignment</h1>
                    <p>Create a new assignment for your course.</p>
                </div>
            </div>

            <AssignmentForm
                onSubmit={handleSubmit}
                onCancel={() => navigate("/teacher/assignments")}
            />
        </div>
    );
};

export default CreateAssignmentPage;
