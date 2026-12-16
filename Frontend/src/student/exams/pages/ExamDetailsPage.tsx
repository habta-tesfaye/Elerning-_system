
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import StudentLayout from "../../components/StudentLayout";

import { getStudentExamById } from "../services/exams.service";

import type { StudentExamDetails } from "../services/exams.service";

import "./ExamDetailsPage.css";

function ExamDetailsPage() {
    const { id } = useParams<{ id: string }>();

    const [exam, setExam] = useState<StudentExamDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadExam = async () => {
            if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
                setError("Invalid examination ID.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const examData = await getStudentExamById(Number(id));
                setExam(examData);
            } catch (err) {
                console.error("Failed to load examination:", err);
                setError("Unable to load examination details.");
            } finally {
                setLoading(false);
            }
        };

        void loadExam();
    }, [id]);

    if (loading) {
        return (
            <StudentLayout>
                <div className="exam-details-message">
                    Loading examination details...
                </div>
            </StudentLayout>
        );
    }

    if (error || !exam) {
        return (
            <StudentLayout>
                <div className="exam-details-message exam-details-error">
                    <h2>Examination unavailable</h2>
                    <p>{error || "Examination not found."}</p>

                    <Link to="/student/exams">
                        Back to Examinations
                    </Link>
                </div>
            </StudentLayout>
        );
    }

    const questionCount = exam.questions?.length ?? 0;
    const isPublished = exam.status === "published";
    const isPdfExam = exam.exam_type === "pdf";

    // Convert relative upload path into a complete URL.
    const pdfUrl = exam.exam_file_url
        ? exam.exam_file_url.startsWith("http")
            ? exam.exam_file_url
            : `http://localhost:5000${exam.exam_file_url}`
        : null;

    return (
        <StudentLayout>
            <section className="exam-details-page">

                <Link
                    to="/student/exams"
                    className="exam-details-back"
                >
                    ← Back to Examinations
                </Link>

                <div className="exam-details-card">

                    <div className="exam-details-heading">
                        <div>
                            <span className="exam-details-label">
                                EXAMINATION DETAILS
                            </span>

                            <h1>{exam.exam_title}</h1>

                            <p>
                                {exam.course_code
                                    ? `${exam.course_code} - `
                                    : ""}
                                {exam.course_title || "Course"}
                            </p>
                        </div>

                        <span
                            className={`exam-details-status ${exam.status}`}
                        >
                            {exam.status}
                        </span>
                    </div>

                    <div className="exam-details-description">
                        <h2>Instructions</h2>

                        <p>
                            {exam.description ||
                                "No additional examination instructions provided."}
                        </p>
                    </div>

                    <div className="exam-details-statistics">

                        <div className="exam-detail-stat">
                            <span>Duration</span>
                            <strong>
                                {exam.duration_minutes} minutes
                            </strong>
                        </div>

                        <div className="exam-detail-stat">
                            <span>Total Marks</span>
                            <strong>{exam.total_marks}</strong>
                        </div>

                        <div className="exam-detail-stat">
                            <span>Questions</span>
                            <strong>{questionCount}</strong>
                        </div>

                        <div className="exam-detail-stat">
                            <span>Exam Type</span>
                            <strong>
                                {isPdfExam ? "PDF Examination" : "Online Examination"}
                            </strong>
                        </div>

                    </div>

                    {(exam.start_time || exam.end_time) && (
                        <div className="exam-details-schedule">
                            <h2>Examination Schedule</h2>

                            {exam.start_time && (
                                <p>
                                    <strong>Start:</strong>{" "}
                                    {new Date(exam.start_time).toLocaleString()}
                                </p>
                            )}

                            {exam.end_time && (
                                <p>
                                    <strong>End:</strong>{" "}
                                    {new Date(exam.end_time).toLocaleString()}
                                </p>
                            )}
                        </div>
                    )}

                    {isPdfExam && (
                        <div className="exam-pdf-section">
                            <h2>Original Examination PDF</h2>

                            <p>
                                This examination was provided as a PDF by your teacher.
                                You can open the original document before starting.
                            </p>

                            {pdfUrl ? (
                                <>
                                    <iframe
                                        src={pdfUrl}
                                        title="Original Examination PDF"
                                        className="exam-pdf-preview"
                                    />

                                    <a
                                        href={pdfUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="exam-pdf-open"
                                    >
                                        📄 Open Original PDF
                                    </a>
                                </>
                            ) : (
                                <p className="exam-details-error">
                                    The original PDF is not available.
                                </p>
                            )}
                        </div>
                    )}

                    {questionCount > 0 && (
                        <div className="exam-details-question-summary">
                            <h2>Examination Questions</h2>

                            <p>
                                This examination contains {questionCount} questions.
                                The questions will appear when you start the examination.
                            </p>
                        </div>
                    )}

                    <div className="exam-details-actions">

                        {isPublished && questionCount > 0 ? (
                            <Link
                                to={`/student/exams/${exam.exam_id}/take`}
                                className="exam-details-start"
                            >
                                Start Examination
                            </Link>
                        ) : (
                            <button
                                type="button"
                                disabled
                                className="exam-details-disabled"
                            >
                                {!isPublished
                                    ? "Examination Not Available"
                                    : "No Questions Available"}
                            </button>
                        )}

                        <Link
                            to="/student/exams"
                            className="exam-details-cancel"
                        >
                            Back to Exams
                        </Link>

                    </div>

                </div>
            </section>
        </StudentLayout>
    );
}

export default ExamDetailsPage;
