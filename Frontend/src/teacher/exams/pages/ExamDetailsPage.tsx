
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import QuestionManager from "../../questions/components/QuestionManager";
import ExamStatus from "../components/ExamStatus";
import { getTeacherExamById } from "../services/exams.service";
import type { TeacherExam } from "../services/exams.service";

import "./ExamDetailsPage.css";

const ExamDetailsPage = () => {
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

    const formatDate = (date: string | null | undefined) => {
        if (!date) return "Not scheduled";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleString();
    };

    if (loading) {
        return (
            <div className="exam-details-page">
                <p className="exam-details-loading">
                    Loading exam details...
                </p>
            </div>
        );
    }

    if (error || !exam) {
        return (
            <div className="exam-details-page">
                <div className="exam-details-error">
                    {error || "Exam not found."}
                </div>

                <button onClick={() => navigate("/teacher/exams")}>
                    Back to Exams
                </button>
            </div>
        );
    }

    return (
        <div className="exam-details-page">
            <div className="exam-details-header">
                <div>
                    <h1>Exam Details</h1>
                    <p>View your examination information.</p>
                </div>

                <button
                    className="exam-details-back"
                    onClick={() => navigate("/teacher/exams")}
                >
                    Back to Exams
                </button>
            </div>

            {/* Exam Information */}
            <div className="exam-details-card">
                <div className="exam-details-title">
                    <div>
                        <span className="exam-details-label">
                            Exam Title
                        </span>
                        <h2>{exam.exam_title}</h2>
                    </div>

                    <ExamStatus status={exam.status} />
                </div>

                <div className="exam-details-grid">
                    <div className="exam-detail-item">
                        <span>Exam ID</span>
                        <strong>{exam.exam_id}</strong>
                    </div>

                    <div className="exam-detail-item">
                        <span>Course ID</span>
                        <strong>{exam.course_id}</strong>
                    </div>

                    <div className="exam-detail-item">
                        <span>Total Marks</span>
                        <strong>{exam.total_marks}</strong>
                    </div>

                    <div className="exam-detail-item">
                        <span>Duration</span>
                        <strong>{exam.duration_minutes} minutes</strong>
                    </div>

                    <div className="exam-detail-item">
                        <span>Start Time</span>
                        <strong>{formatDate(exam.start_time)}</strong>
                    </div>

                    <div className="exam-detail-item">
                        <span>End Time</span>
                        <strong>{formatDate(exam.end_time)}</strong>
                    </div>

                    <div className="exam-detail-item">
                        <span>Created At</span>
                        <strong>{formatDate(exam.created_at)}</strong>
                    </div>

                    <div className="exam-detail-item">
                        <span>Last Updated</span>
                        <strong>{formatDate(exam.updated_at)}</strong>
                    </div>
                </div>

                <div className="exam-details-description">
                    <h3>Description</h3>
                    <p>
                        {exam.description || "No description provided."}
                    </p>
                </div>

                <div className="exam-details-actions">
                    <button
                        className="exam-edit-button"
                        onClick={() =>
                            navigate(`/teacher/exams/edit/${exam.exam_id}`)
                        }
                    >
                        Edit Exam
                    </button>

                    <button
                        className="exam-back-button"
                        onClick={() => navigate("/teacher/exams")}
                    >
                        Return to Exam List
                    </button>
                </div>
            </div>

            {/* Exam Question Management */}
            <QuestionManager examId={exam.exam_id} />
        </div>
    );
};

export default ExamDetailsPage;
