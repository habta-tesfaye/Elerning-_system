
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ExamTable from "../components/ExamTable";
import {
    getTeacherExams,
    updateTeacherExamStatus,
    deleteTeacherExam
} from "../services/exams.service";

import type {
    TeacherExam,
    ExamStatus
} from "../services/exams.service";

import "./TeacherExamsPage.css";

const TeacherExamsPage = () => {
    const navigate = useNavigate();

    const [exams, setExams] = useState<TeacherExam[]>([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadExams = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getTeacherExams();
            setExams(data);
        } catch {
            setError("Failed to load exams. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadExams();
    }, []);

    const handleStatusChange = async (
        examId: number,
        status: ExamStatus
    ) => {
        try {
            await updateTeacherExamStatus(examId, status);
            await loadExams();
        } catch {
            setError("Failed to update exam status.");
        }
    };

    const handleDelete = async (examId: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this exam?"
        );

        if (!confirmed) return;

        try {
            await deleteTeacherExam(examId);
            await loadExams();
        } catch {
            setError("Failed to delete exam.");
        }
    };

    const filteredExams = exams.filter((exam) =>
        filter === "all" ? true : exam.status === filter
    );

    const draftCount = exams.filter(
        (exam) => exam.status === "draft"
    ).length;

    const publishedCount = exams.filter(
        (exam) => exam.status === "published"
    ).length;

    const closedCount = exams.filter(
        (exam) => exam.status === "closed"
    ).length;

    return (
        <div className="teacher-exams-page">

            <div className="exams-header">
                <div>
                    <h1>Exam Management</h1>
                    <p>Create, manage, and monitor your course exams.</p>
                </div>

                <button
                    className="create-exam-button"
                    onClick={() => navigate("/teacher/exams/create")}
                >
                    + Create New Exam
                </button>
            </div>

            <div className="exam-statistics">
                <div className="exam-stat-card">
                    <span>Total Exams</span>
                    <h2>{exams.length}</h2>
                </div>

                <div className="exam-stat-card">
                    <span>Draft Exams</span>
                    <h2>{draftCount}</h2>
                </div>

                <div className="exam-stat-card">
                    <span>Published Exams</span>
                    <h2>{publishedCount}</h2>
                </div>

                <div className="exam-stat-card">
                    <span>Closed Exams</span>
                    <h2>{closedCount}</h2>
                </div>
            </div>

            <div className="exams-content">

                <div className="exams-toolbar">
                    <h2>My Exams</h2>

                    <select
                        value={filter}
                        onChange={(event) => setFilter(event.target.value)}
                    >
                        <option value="all">All Exams</option>
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>

                {error && (
                    <div className="exam-error">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="exam-loading">Loading exams...</p>
                ) : (
                    <ExamTable
                        exams={filteredExams}
                        onView={(id) =>
                            navigate(`/teacher/exams/${id}`)
                        }
                        onEdit={(id) =>
                            navigate(`/teacher/exams/edit/${id}`)
                        }
                        onStatusChange={handleStatusChange}
                        onDelete={handleDelete}
                    />
                )}

            </div>
        </div>
    );
};

export default TeacherExamsPage;
