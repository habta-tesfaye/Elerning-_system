
import { useNavigate } from "react-router-dom";

import ExamForm from "../components/ExamForm";
import "./CreateExamPage.css";

const CreateExamPage = () => {
    const navigate = useNavigate();

    const handleSuccess = () => {
        navigate("/teacher/exams");
    };

    const handleCancel = () => {
        navigate("/teacher/exams");
    };

    return (
        <div className="create-exam-page">
            <div className="create-exam-header">
                <div>
                    <h1>Create New Exam</h1>
                    <p>
                        Create an examination for one of your courses.
                    </p>
                </div>

                <button
                    type="button"
                    className="back-exams-button"
                    onClick={handleCancel}
                >
                    Back to Exams
                </button>
            </div>

            <div className="create-exam-content">
                <ExamForm
                    onSuccess={handleSuccess}
                    onCancel={handleCancel}
                />
            </div>
        </div>
    );
};

export default CreateExamPage;
