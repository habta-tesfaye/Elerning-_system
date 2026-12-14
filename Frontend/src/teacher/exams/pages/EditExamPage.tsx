
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ExamForm from "../components/ExamForm";
import { getTeacherExamById } from "../services/exams.service";
import type { TeacherExam } from "../services/exams.service";

import "./EditExamPage.css";

const EditExamPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [exam, setExam] = useState<TeacherExam | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadExam = async () => {
            try {
                if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
                    setError("Invalid exam ID.");
                    return;
                }

                const data = await getTeacherExamById(Number(id));
                setExam(data);
            } catch {
                setError("Unable to load exam details.");
            } finally {
                setLoading(false);
            }
        };

        void loadExam();
    }, [id]);

    const handleSuccess = () => {
        navigate("/teacher/exams");
    };

    const handleCancel = () => {
        navigate("/teacher/exams");
    };

    return (
        <div className="edit-exam-page">
            <div className="edit-exam-header">
                <div>
                    <h1>Edit Exam</h1>
                    <p>Update your examination information.</p>
                </div>

                <button
                    type="button"
                    className="edit-back-button"
                    onClick={handleCancel}
                >
                    Back to Exams
                </button>
            </div>

            <div className="edit-exam-content">
                {loading ? (
                    <p className="edit-exam-loading">
                        Loading exam details...
                    </p>
                ) : error ? (
                    <p className="edit-exam-error">{error}</p>
                ) : exam ? (
                    <ExamForm
                        initialData={exam}
                        onSuccess={handleSuccess}
                        onCancel={handleCancel}
                    />
                ) : null}
            </div>
        </div>
    );
};

export default EditExamPage;
