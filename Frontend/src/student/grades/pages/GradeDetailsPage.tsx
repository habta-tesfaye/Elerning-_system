
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    getStudentGradeById,
    type StudentGrade
} from "../services/grades.service";

import "./GradeDetailsPage.css";

function GradeDetailsPage() {
    const { id } = useParams<{ id: string }>();

    const [grade, setGrade] = useState<StudentGrade | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadGrade = useCallback(async () => {
        const gradeId = Number(id);

        if (!id || !Number.isInteger(gradeId) || gradeId <= 0) {
            setError("Invalid grade ID. Please select a valid grade.");
            setGrade(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const response = await getStudentGradeById(gradeId);

            setGrade(response);
        } catch (err: unknown) {
            console.error("Load grade details error:", err);

            setGrade(null);

            if (
                typeof err === "object" &&
                err !== null &&
                "response" in err
            ) {
                const apiError = err as {
                    response?: {
                        status?: number;
                        data?: { message?: string };
                    };
                };

                if (apiError.response?.status === 404) {
                    setError("Grade not found or you do not have permission to view it.");
                } else {
                    setError(
                        apiError.response?.data?.message ||
                        "Unable to load grade details. Please try again."
                    );
                }
            } else {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load grade details."
                );
            }
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        void loadGrade();
    }, [loadGrade]);

    const obtainedMarks = grade
        ? Number(grade.marks_obtained)
        : 0;

    const totalMarks = grade
        ? Number(grade.total_marks)
        : 0;

    const percentage =
        totalMarks > 0
            ? Math.round((obtainedMarks / totalMarks) * 100)
            : 0;

    const formattedDate = (date: string) => {
        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleString();
    };

    if (loading) {
        return (
            <div className="grade-details-loading">
                <div className="grade-details-spinner" />
                <p>Loading grade details...</p>
            </div>
        );
    }

    if (error || !grade) {
        return (
            <div className="grade-details-page">
                <Link
                    to="/student/grades"
                    className="grade-details-back"
                >
                    ← Back to My Grades
                </Link>

                <div className="grade-details-error">
                    <h2>Unable to Display Grade</h2>
                    <p>{error || "Grade information is unavailable."}</p>

                    <button
                        type="button"
                        onClick={() => void loadGrade()}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="grade-details-page">

            {/* Navigation */}
            <div className="grade-details-navigation">
                <Link to="/student/grades">
                    ← Back to My Grades
                </Link>

                <span>Grade Details</span>
            </div>

            {/* Header */}
            <div className="grade-details-header">
                <div>
                    <span className="grade-details-label">
                        ACADEMIC RECORD
                    </span>

                    <h1>{grade.course_title}</h1>

                    <p>
                        Course Code: {grade.course_code}
                    </p>
                </div>

                <div className="grade-details-grade-badge">
                    {grade.grade_letter || "Not assigned"}
                </div>
            </div>

            {/* Performance Overview */}
            <section className="grade-details-overview">
                <h2>Performance Overview</h2>

                <div className="grade-details-stats">

                    <div className="grade-details-stat">
                        <span>Marks Obtained</span>
                        <strong>
                            {obtainedMarks} / {totalMarks}
                        </strong>
                    </div>

                    <div className="grade-details-stat">
                        <span>Percentage</span>
                        <strong>{percentage}%</strong>
                    </div>

                    <div className="grade-details-stat">
                        <span>Grade Letter</span>
                        <strong>
                            {grade.grade_letter || "Not assigned"}
                        </strong>
                    </div>

                </div>

                <div
                    className="grade-details-progress"
                    role="progressbar"
                    aria-valuenow={percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className="grade-details-progress-fill"
                        style={{
                            width: `${Math.min(100, Math.max(0, percentage))}%`
                        }}
                    />
                </div>

                <p className="grade-details-progress-text">
                    You obtained {percentage}% of the available marks.
                </p>
            </section>

            {/* Teacher Feedback */}
            <section className="grade-details-feedback">
                <h2>Teacher Feedback</h2>

                {grade.feedback ? (
                    <div className="grade-details-feedback-content">
                        <p>{grade.feedback}</p>
                    </div>
                ) : (
                    <div className="grade-details-no-feedback">
                        <p>No teacher feedback has been provided yet.</p>
                    </div>
                )}
            </section>

            {/* Grade Information */}
            <section className="grade-details-information">
                <h2>Grade Information</h2>

                <div className="grade-details-information-grid">
                    <div>
                        <span>Grade ID</span>
                        <strong>{grade.grade_id}</strong>
                    </div>

                    <div>
                        <span>Course ID</span>
                        <strong>{grade.course_id}</strong>
                    </div>

                    <div>
                        <span>Teacher ID</span>
                        <strong>{grade.teacher_id}</strong>
                    </div>

                    <div>
                        <span>Graded Date</span>
                        <strong>{formattedDate(grade.graded_at)}</strong>
                    </div>

                    <div>
                        <span>Last Updated</span>
                        <strong>{formattedDate(grade.updated_at)}</strong>
                    </div>
                </div>
            </section>

        </div>
    );
}

export default GradeDetailsPage;
