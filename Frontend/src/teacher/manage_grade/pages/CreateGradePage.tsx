
import { useNavigate } from "react-router-dom";

import GradeForm from "../components/GradeForm";
import type { Grade } from "../components/GradeTable";

import "./CreateGradePage.css";

function CreateGradePage() {
    const navigate = useNavigate();

    const handleSubmit = (grade: Grade) => {
        console.log("New grade:", grade);

        // API integration will be added next.
        navigate("/teacher/grades");
    };

    const handleCancel = () => {
        navigate("/teacher/grades");
    };

    return (
        <div className="create-grade-page">
            <GradeForm
                grade={null}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
            />
        </div>
    );
}

export default CreateGradePage;
