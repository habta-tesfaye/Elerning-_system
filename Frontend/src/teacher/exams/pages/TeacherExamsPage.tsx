
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import ExamTable from "../components/ExamTable";

import {
    getTeacherExams,
    updateTeacherExamStatus,
    deleteTeacherExam
} from "../services/exams.service";

import type {
    TeacherExam,
    ExamStatus,
    ExamType
} from "../services/exams.service";

import "./TeacherExamsPage.css";

type ExamFilter = "all" | ExamStatus;
type TypeFilter = "all" | ExamType;

const TeacherExamsPage = () => {
    const navigate = useNavigate();

    const [exams, setExams] = useState<TeacherExam[]>([]);
    const [filter, setFilter] = useState<ExamFilter>("all");
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    // Load exams belonging to the authenticated teacher.
    const loadExams = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError("");

            const response = await getTeacherExams();

            setExams(Array.isArray(response) ? response : []);
        } catch (err) {
            console.error("Failed to load teacher exams:", err);
            setError("Unable to load your exams. Please try again.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        void loadExams();
    }, [loadExams]);

    // Update exam publication status.
    const handleStatusChange = async (
        examId: number,
        status: ExamStatus
    ) => {
        try {
            setActionLoading(examId);
            setError("");

            await updateTeacherExamStatus(examId, status);

            await loadExams(false);
        } catch (err) {
            console.error("Failed to update exam status:", err);
            setError("Unable to update exam status. Please try again.");
        } finally {
            setActionLoading(null);
        }
    };

    // Delete an exam.
    const handleDelete = async (examId: number) => {
        const exam = exams.find((item) => item.exam_id === examId);

        if (!exam) {
            setError("Exam not found.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete "${exam.exam_title}"?\n\nThis action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setActionLoading(examId);
            setError("");

            await deleteTeacherExam(examId);

            setExams((previous) =>
                previous.filter((item) => item.exam_id !== examId)
            );
        } catch (err) {
            console.error("Failed to delete exam:", err);
            setError(
                "Unable to delete this exam. It may have student attempts or related records."
            );
        } finally {
            setActionLoading(null);
        }
    };

    // Calculate dashboard statistics.
    const statistics = useMemo(() => ({
        total: exams.length,
        draft: exams.filter((exam) => exam.status === "draft").length,
        published: exams.filter((exam) => exam.status === "published").length,
        closed: exams.filter((exam) => exam.status === "closed").length,
        online: exams.filter((exam) => exam.exam_type === "online").length,
        pdf: exams.filter((exam) => exam.exam_type === "pdf").length
    }), [exams]);

    // Filter and search exams.
    const filteredExams = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return exams.filter((exam) => {
            const matchesStatus =
                filter === "all" || exam.status === filter;

            const matchesType =
                typeFilter === "all" || exam.exam_type === typeFilter;

            const matchesSearch =
                !normalizedSearch ||
                exam.exam_title.toLowerCase().includes(normalizedSearch) ||
                String(exam.course_id).includes(normalizedSearch);

            return matchesStatus && matchesType && matchesSearch;
        });
    }, [exams, filter, typeFilter, search]);

    return (
        <main className="teacher-exams-page">

            <header className="exams-header">
                <div className="exams-header-content">
                    <span className="exams-eyebrow">
                        TEACHER WORKSPACE
                    </span>

                    <h1>Exam Management</h1>

                    <p>
                        Create examinations, manage questions, and control
                        student access to your assessments.
                    </p>
                </div>

                <button
                    type="button"
                    className="create-exam-button"
                    onClick={() => navigate("/teacher/exams/create")}
                >
                    <span aria-hidden="true">+</span>
                    Create New Exam
                </button>
            </header>

            {/* Statistics */}
            <section className="exam-statistics" aria-label="Exam statistics">

                <article className="exam-stat-card stat-total">
                    <div className="exam-stat-icon">▤</div>
                    <div>
                        <span>Total Exams</span>
                        <h2>{statistics.total}</h2>
                    </div>
                </article>

                <article className="exam-stat-card stat-draft">
                    <div className="exam-stat-icon">◷</div>
                    <div>
                        <span>Draft Exams</span>
                        <h2>{statistics.draft}</h2>
                    </div>
                </article>

                <article className="exam-stat-card stat-published">
                    <div className="exam-stat-icon">✓</div>
                    <div>
                        <span>Published Exams</span>
                        <h2>{statistics.published}</h2>
                    </div>
                </article>

                <article className="exam-stat-card stat-closed">
                    <div className="exam-stat-icon">■</div>
                    <div>
                        <span>Closed Exams</span>
                        <h2>{statistics.closed}</h2>
                    </div>
                </article>

            </section>

            {/* Exam list */}
            <section className="exams-content">

                <div className="exams-toolbar">
                    <div>
                        <h2>My Examinations</h2>
                        <p>
                            {filteredExams.length} examination(s) found
                        </p>
                    </div>

                    <button
                        type="button"
                        className="exam-refresh-button"
                        onClick={() => void loadExams(false)}
                        disabled={refreshing || loading}
                    >
                        {refreshing ? "Refreshing..." : "↻ Refresh"}
                    </button>
                </div>

                {/* Search and filters */}
                <div className="exams-filters">

                    <div className="exam-search">
                        <span aria-hidden="true">⌕</span>

                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search exams by title or course ID..."
                            aria-label="Search exams"
                        />
                    </div>

                    <select
                        value={filter}
                        onChange={(event) =>
                            setFilter(event.target.value as ExamFilter)
                        }
                        aria-label="Filter by exam status"
                    >
                        <option value="all">All Statuses</option>
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="closed">Closed</option>
                    </select>

                    <select
                        value={typeFilter}
                        onChange={(event) =>
                            setTypeFilter(event.target.value as TypeFilter)
                        }
                        aria-label="Filter by exam type"
                    >
                        <option value="all">All Exam Types</option>
                        <option value="online">Online Exams</option>
                        <option value="pdf">PDF Exams</option>
                    </select>

                </div>

                {error && (
                    <div className="exam-error" role="alert">
                        <span>{error}</span>

                        <button
                            type="button"
                            onClick={() => void loadExams()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="exam-loading">
                        <div className="exam-spinner" />
                        <p>Loading your examinations...</p>
                    </div>
                ) : exams.length === 0 ? (
                    <div className="exam-empty-state">
                        <div className="exam-empty-icon">▤</div>
                        <h3>No examinations yet</h3>
                        <p>
                            Create your first exam to assess your students'
                            learning progress.
                        </p>

                        <button
                            type="button"
                            className="create-exam-button"
                            onClick={() => navigate("/teacher/exams/create")}
                        >
                            + Create Your First Exam
                        </button>
                    </div>
                ) : filteredExams.length === 0 ? (
                    <div className="exam-empty-state">
                        <h3>No matching examinations</h3>
                        <p>
                            Try changing your search or filters.
                        </p>

                        <button
                            type="button"
                            className="exam-reset-button"
                            onClick={() => {
                                setSearch("");
                                setFilter("all");
                                setTypeFilter("all");
                            }}
                        >
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <ExamTable
                        exams={filteredExams}
                        onView={(id) => navigate(`/teacher/exams/${id}`)}
                        onStatusChange={handleStatusChange}
                        onDelete={handleDelete}
                    />
                )}

                {actionLoading !== null && (
                    <p className="exam-action-feedback" role="status">
                        Processing exam #{actionLoading}...
                    </p>
                )}

                <div className="exam-type-summary">
                    <span>Online exams: <strong>{statistics.online}</strong></span>
                    <span>PDF exams: <strong>{statistics.pdf}</strong></span>
                </div>

            </section>
        </main>
    );
};

export default TeacherExamsPage;
