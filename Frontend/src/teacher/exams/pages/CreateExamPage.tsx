
import { useNavigate } from "react-router-dom";

import ExamForm from "../components/ExamForm";
import "./CreateExamPage.css";

const CreateExamPage = () => {
    const navigate = useNavigate();

    const handleSuccess = () => {
        navigate("/teacher/exams", {
            replace: true,
            state: {
                message: "Your examination was created successfully."
            }
        });
    };

    const handleCancel = () => {
        navigate("/teacher/exams");
    };

    return (
        <main className="create-exam-page">

            <header className="create-exam-header">
                <div className="create-exam-heading">
                    <div className="create-exam-breadcrumb">
                        <button
                            type="button"
                            onClick={handleCancel}
                        >
                            Teacher Dashboard
                        </button>

                        <span>/</span>

                        <button
                            type="button"
                            onClick={handleCancel}
                        >
                            Exam Management
                        </button>

                        <span>/</span>

                        <span className="current-breadcrumb">
                            Create Exam
                        </span>
                    </div>

                    <span className="create-exam-eyebrow">
                        EXAM MANAGEMENT
                    </span>

                    <h1>Create New Examination</h1>

                    <p>
                        Set up an assessment for your course, choose the
                        examination format, and configure its schedule.
                    </p>
                </div>

                <button
                    type="button"
                    className="back-exams-button"
                    onClick={handleCancel}
                >
                    <span aria-hidden="true">←</span>
                    Back to Exams
                </button>
            </header>

            <section className="create-exam-content">
                <div className="create-exam-intro">
                    <div className="create-exam-intro-icon">
                        <span aria-hidden="true">▤</span>
                    </div>

                    <div>
                        <h2>Examination Setup</h2>
                        <p>
                            Complete the information below to create your exam.
                            You can add questions or upload a PDF after creation.
                        </p>
                    </div>
                </div>

                <ExamForm
                    onSuccess={handleSuccess}
                    onCancel={handleCancel}
                />

                <div className="create-exam-help">
                    <span aria-hidden="true">ⓘ</span>

                    <p>
                        <strong>Remember:</strong> Newly created exams start
                        as drafts. Review the questions or PDF document before
                        publishing the exam to students.
                    </p>
                </div>
            </section>

        </main>
    );
};

export default CreateExamPage;
