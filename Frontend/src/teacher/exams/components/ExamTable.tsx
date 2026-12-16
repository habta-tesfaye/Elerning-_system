
import { useMemo, useState } from "react";
import type {
    TeacherExam,
    ExamStatus as ExamStatusType
} from "../services/exams.service";
import ExamStatus from "./ExamStatus";
import "./ExamTable.css";

interface ExamTableProps {
    exams: TeacherExam[];
    onView: (examId: number) => void;
    onEdit?: (examId: number) => void;
    onStatusChange: (
        examId: number,
        status: ExamStatusType
    ) => void | Promise<void>;
    onDelete: (examId: number) => void;
}

const ExamTable = ({
    exams,
    onView,
    onStatusChange,
    onDelete
}: ExamTableProps) => {
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [processingId, setProcessingId] = useState<number | null>(null);

    const filteredExams = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return exams.filter((exam) => {
            const matchesSearch =
                exam.exam_title.toLowerCase().includes(searchValue) ||
                String(exam.exam_id).includes(searchValue) ||
                String(exam.course_id).includes(searchValue);

            const examType = exam.exam_type ?? "online";
            const matchesType =
                typeFilter === "all" || examType === typeFilter;

            return matchesSearch && matchesType;
        });
    }, [exams, search, typeFilter]);

    const handleStatusChange = async (
        examId: number,
        status: ExamStatusType
    ) => {
        try {
            setProcessingId(examId);
            await onStatusChange(examId, status);
        } finally {
            setProcessingId(null);
        }
    };

    const handleDelete = (exam: TeacherExam) => {
        const confirmed = window.confirm(
            `Delete "${exam.exam_title}"?\n\nThis action may permanently remove the exam and its related data.`
        );

        if (confirmed) {
            onDelete(exam.exam_id);
        }
    };

    return (
        <section className="exam-management-panel">
            <div className="exam-panel-heading">
                <div>
                    <h2>All Examinations</h2>
                    <p>Manage your course assessments and publication status.</p>
                </div>

                <span className="exam-total-count">
                    {filteredExams.length} exams
                </span>
            </div>

            <div className="exam-table-toolbar">
                <div className="exam-search-box">
                    <span aria-hidden="true">⌕</span>
                    <input
                        type="search"
                        placeholder="Search exam title, ID or course..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        aria-label="Search exams"
                    />
                </div>

                <select
                    className="exam-type-filter"
                    value={typeFilter}
                    onChange={(event) => setTypeFilter(event.target.value)}
                    aria-label="Filter by exam type"
                >
                    <option value="all">All exam types</option>
                    <option value="online">Online exams</option>
                    <option value="pdf">PDF exams</option>
                </select>
            </div>

            {filteredExams.length === 0 ? (
                <div className="exam-empty-state">
                    <div className="exam-empty-icon">▤</div>
                    <h3>No examinations found</h3>
                    <p>
                        {exams.length === 0
                            ? "Create your first examination to get started."
                            : "Try changing your search or exam type filter."}
                    </p>
                </div>
            ) : (
                <div className="exam-table-scroll">
                    <table className="exam-table">
                        <thead>
                            <tr>
                                <th>EXAMINATION</th>
                                <th>TYPE</th>
                                <th>COURSE</th>
                                <th>MARKS</th>
                                <th>DURATION</th>
                                <th>STATUS</th>
                                <th className="exam-action-heading">ACTIONS</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredExams.map((exam) => {
                                const examType = exam.exam_type ?? "online";
                                const isProcessing =
                                    processingId === exam.exam_id;

                                return (
                                    <tr key={exam.exam_id}>
                                        <td>
                                            <div className="exam-title-cell">
                                                <div className={`exam-type-icon ${examType}`}>
                                                    {examType === "pdf" ? "PDF" : "ON"}
                                                </div>

                                                <div>
                                                    <button
                                                        className="exam-title-link"
                                                        onClick={() => onView(exam.exam_id)}
                                                    >
                                                        {exam.exam_title}
                                                    </button>
                                                    <span className="exam-id-text">
                                                        Exam #{exam.exam_id}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <span className={`exam-type-label ${examType}`}>
                                                {examType === "pdf" ? "PDF Document" : "Online"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="exam-course-value">
                                                Course #{exam.course_id}
                                            </span>
                                        </td>

                                        <td>
                                            <strong>{exam.total_marks}</strong>
                                            <span className="exam-muted-text"> marks</span>
                                        </td>

                                        <td>
                                            {exam.duration_minutes} min
                                        </td>

                                        <td>
                                            <ExamStatus status={exam.status} />
                                        </td>

                                        <td>
                                            <div className="exam-row-actions">
                                                <button
                                                    className="exam-action-button view"
                                                    onClick={() => onView(exam.exam_id)}
                                                >
                                                    View
                                                </button>

                                                {exam.status === "draft" && (
                                                    <button
                                                        className="exam-action-button publish"
                                                        disabled={isProcessing}
                                                        onClick={() =>
                                                            void handleStatusChange(
                                                                exam.exam_id,
                                                                "published"
                                                            )
                                                        }
                                                    >
                                                        {isProcessing ? "Saving..." : "Publish"}
                                                    </button>
                                                )}

                                                {(exam.status === "published" ||
                                                    exam.status === "closed") && (
                                                    <button
                                                        className="exam-action-button draft"
                                                        disabled={isProcessing}
                                                        onClick={() =>
                                                            void handleStatusChange(
                                                                exam.exam_id,
                                                                "draft"
                                                            )
                                                        }
                                                    >
                                                        {isProcessing ? "Saving..." : "Move to Draft"}
                                                    </button>
                                                )}

                                                <button
                                                    className="exam-action-button delete"
                                                    onClick={() => handleDelete(exam)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="exam-table-footer">
                Showing {filteredExams.length} of {exams.length} examinations
            </div>
        </section>
    );
};

export default ExamTable;
