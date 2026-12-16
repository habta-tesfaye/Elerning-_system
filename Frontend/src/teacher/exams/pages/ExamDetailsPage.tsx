
import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import type { ChangeEvent } from "react";

import { useNavigate, useParams } from "react-router-dom";

import QuestionManager from "../../questions/components/QuestionManager";
import ExamStatus from "../components/ExamStatus";

import api from "../../../services/api";

import {
    getTeacherExamById,
    updateTeacherExamStatus,
    deleteTeacherExam,
    uploadTeacherExamPdf
} from "../services/exams.service";

import type {
    TeacherExam,
    ExamStatus as ExamStatusType
} from "../services/exams.service";

import "./ExamDetailsPage.css";

const MAX_PDF_SIZE = 10 * 1024 * 1024;

const ExamDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const examId = Number(id);

    const [exam, setExam] = useState<TeacherExam | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [actionLoading, setActionLoading] = useState(false);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [uploadSuccess, setUploadSuccess] = useState("");

    const fileInputRef = useRef<HTMLInputElement>(null);

    // ================================================
    // LOAD EXAM
    // ================================================

    const loadExam = useCallback(async (showLoading = true) => {
        if (!id || !Number.isInteger(examId) || examId <= 0) {
            setError("Invalid exam ID.");
            setLoading(false);
            return;
        }

        try {
            if (showLoading) {
                setLoading(true);
            }

            setError("");

            const data = await getTeacherExamById(examId);

            setExam(data);
        } catch (err) {
            console.error("Failed to load exam:", err);
            setError("Unable to load exam details. Please try again.");
        } finally {
            if (showLoading) {
                setLoading(false);
            }
        }
    }, [examId, id]);

    useEffect(() => {
        void loadExam();
    }, [loadExam]);

    // ================================================
    // FORMAT DATE
    // ================================================

    const formatDate = (date: string | null | undefined): string => {
        if (!date) return "Not scheduled";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleString();
    };

    // ================================================
    // CHANGE EXAM STATUS
    // ================================================

    const handleStatusChange = async (status: ExamStatusType) => {
        if (!exam || actionLoading) return;

        // PDF exams require an uploaded document before publishing.
        if (
            status === "published" &&
            exam.exam_type === "pdf" &&
            !exam.exam_file_url
        ) {
            setError(
                "Please upload the PDF document before publishing this exam."
            );
            return;
        }

        const messages: Record<ExamStatusType, string> = {
            draft: "Move this exam back to draft?",
            published: exam.status === "closed"
                ? "Publish this closed exam again? Your existing questions and exam content will be preserved."
                : "Publish this exam for enrolled students?",
            closed: "Close this exam? Your existing questions and exam content will be preserved."
        };

        if (!window.confirm(messages[status])) return;

        try {
            setActionLoading(true);
            setError("");

            // Only changes exam status. Does not delete questions.
            await updateTeacherExamStatus(exam.exam_id, status);

            await loadExam(false);
        } catch (err) {
            console.error("Failed to change exam status:", err);

            const responseMessage =
                typeof err === "object" &&
                err !== null &&
                "response" in err
                    ? (
                        err as {
                            response?: {
                                data?: {
                                    message?: string;
                                };
                            };
                        }
                    ).response?.data?.message
                    : undefined;

            setError(
                responseMessage ||
                "Unable to change exam status. Check whether the backend allows this status transition."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // ================================================
    // DELETE EXAM
    // ================================================

    const handleDelete = async () => {
        if (!exam || actionLoading) return;

        const confirmed = window.confirm(
            `Delete "${exam.exam_title}"?\n\nThis will permanently delete the examination.`
        );

        if (!confirmed) return;

        try {
            setActionLoading(true);
            setError("");

            await deleteTeacherExam(exam.exam_id);

            navigate("/teacher/exams", {
                replace: true,
                state: {
                    message: "Exam deleted successfully."
                }
            });
        } catch (err) {
            console.error("Failed to delete exam:", err);

            setError(
                "Unable to delete this exam. It may have student attempts or related records."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // ================================================
    // SELECT PDF
    // ================================================

    const handleFileChange = (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0] ?? null;

        setSelectedFile(null);
        setUploadError("");
        setUploadSuccess("");

        if (!file) return;

        const isPdf =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPdf) {
            setUploadError("Please select a PDF document.");
            event.target.value = "";
            return;
        }

        if (file.size === 0) {
            setUploadError("The selected PDF file is empty.");
            event.target.value = "";
            return;
        }

        if (file.size > MAX_PDF_SIZE) {
            setUploadError("PDF file must not exceed 10 MB.");
            event.target.value = "";
            return;
        }

        setSelectedFile(file);
    };

    // ================================================
    // UPLOAD PDF
    // ================================================

    const handlePdfUpload = async () => {
        if (!exam || !selectedFile || uploading) {
            setUploadError("Please select a PDF file first.");
            return;
        }

        try {
            setUploading(true);
            setUploadError("");
            setUploadSuccess("");

            await uploadTeacherExamPdf(exam.exam_id, selectedFile);

            setSelectedFile(null);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            setUploadSuccess("PDF uploaded successfully.");

            await loadExam(false);
        } catch (err) {
            console.error("PDF upload failed:", err);

            const responseMessage =
                typeof err === "object" &&
                err !== null &&
                "response" in err
                    ? (
                        err as {
                            response?: {
                                data?: {
                                    message?: string;
                                };
                            };
                        }
                    ).response?.data?.message
                    : undefined;

            setUploadError(
                responseMessage || "PDF upload failed. Please try again."
            );
        } finally {
            setUploading(false);
        }
    };

    // ================================================
    // PDF URL
    // ================================================

    const getPdfUrl = (): string => {
        if (!exam?.exam_file_url) return "";

        try {
            const apiBaseUrl =
                api.defaults.baseURL || window.location.origin;

            const backendOrigin = new URL(
                apiBaseUrl,
                window.location.origin
            ).origin;

            return new URL(
                exam.exam_file_url,
                backendOrigin
            ).toString();
        } catch (err) {
            console.error("Invalid PDF URL:", err);
            return "";
        }
    };

    // ================================================
    // LOADING
    // ================================================

    if (loading) {
        return (
            <main className="exam-details-page">
                <div className="exam-details-loading">
                    <span className="exam-details-spinner" />
                    <p>Loading examination details...</p>
                </div>
            </main>
        );
    }

    // ================================================
    // ERROR
    // ================================================

    if (error && !exam) {
        return (
            <main className="exam-details-page">
                <div className="exam-details-error">
                    <h2>Unable to open exam</h2>
                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={() => navigate("/teacher/exams")}
                    >
                        Back to Exams
                    </button>
                </div>
            </main>
        );
    }

    if (!exam) return null;

    const pdfUrl = getPdfUrl();

    // ================================================
    // PAGE
    // ================================================

    return (
        <main className="exam-details-page">

            <header className="exam-details-header">
                <div>
                    <span className="exam-details-eyebrow">
                        TEACHER WORKSPACE / EXAMINATIONS
                    </span>

                    <h1>Exam Details</h1>

                    <p>
                        View and manage your examination, documents,
                        availability, and questions.
                    </p>
                </div>

                <button
                    type="button"
                    className="exam-details-back"
                    onClick={() => navigate("/teacher/exams")}
                >
                    ← Back to Exams
                </button>
            </header>

            {error && (
                <div className="exam-details-alert" role="alert">
                    {error}
                </div>
            )}

            {/* EXAM INFORMATION */}

            <section className="exam-details-card">

                <div className="exam-details-title">
                    <div className="exam-details-title-content">
                        <span className="exam-details-label">
                            {exam.exam_type === "pdf"
                                ? "PDF EXAM"
                                : "ONLINE EXAM"}
                        </span>

                        <h2>{exam.exam_title}</h2>

                        <p>
                            Exam #{exam.exam_id} · Course #{exam.course_id}
                        </p>
                    </div>

                    <ExamStatus status={exam.status} />
                </div>

                <div className="exam-details-grid">

                    <div className="exam-detail-item">
                        <span>Exam Type</span>
                        <strong>
                            {exam.exam_type === "pdf"
                                ? "PDF Document"
                                : "Online Exam"}
                        </strong>
                    </div>

                    <div className="exam-detail-item">
                        <span>Total Marks</span>
                        <strong>{exam.total_marks} marks</strong>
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
                    <h3>Exam Instructions</h3>

                    <p>
                        {exam.description ||
                            "No examination instructions have been provided."}
                    </p>
                </div>

                {/* STATUS CONTROLS */}

                <div className="exam-management-actions">

                    <div>
                        <h3>Exam Controls</h3>
                        <p>
                            Manage publication and access to this examination.
                        </p>
                    </div>

                    <div className="exam-action-buttons">

                        {exam.status === "draft" && (
                            <button
                                type="button"
                                className="exam-action-publish"
                                onClick={() =>
                                    void handleStatusChange("published")
                                }
                                disabled={actionLoading}
                            >
                                Publish Exam
                            </button>
                        )}

                        {exam.status === "published" && (
                            <>
                                <button
                                    type="button"
                                    className="exam-action-draft"
                                    onClick={() =>
                                        void handleStatusChange("draft")
                                    }
                                    disabled={actionLoading}
                                >
                                    Move to Draft
                                </button>

                                <button
                                    type="button"
                                    className="exam-action-close"
                                    onClick={() =>
                                        void handleStatusChange("closed")
                                    }
                                    disabled={actionLoading}
                                >
                                    Close Exam
                                </button>
                            </>
                        )}

                        {exam.status === "closed" && (
                            <button
                                type="button"
                                className="exam-action-publish"
                                onClick={() =>
                                    void handleStatusChange("published")
                                }
                                disabled={actionLoading}
                            >
                                Publish Again
                            </button>
                        )}

                        <button
                            type="button"
                            className="exam-action-delete"
                            onClick={() => void handleDelete()}
                            disabled={actionLoading}
                        >
                            Delete Exam
                        </button>

                    </div>

                    {actionLoading && (
                        <p className="exam-action-loading" role="status">
                            Updating examination...
                        </p>
                    )}

                </div>
            </section>

            {/* PDF EXAM */}

            {exam.exam_type === "pdf" && (
                <section className="exam-resource-card">

                    <div className="exam-resource-header">
                        <div>
                            <span className="exam-resource-eyebrow">
                                EXAM DOCUMENT
                            </span>

                            <h2>PDF Exam Document</h2>

                            <p>
                                Upload the PDF document students will access.
                            </p>
                        </div>

                        <span className="exam-pdf-icon">PDF</span>
                    </div>

                    <div className="exam-upload-area">

                        <label
                            htmlFor="exam-pdf-file"
                            className="exam-upload-label"
                        >
                            <span className="exam-upload-icon">↑</span>

                            <strong>Select a PDF document</strong>

                            <span>
                                PDF format · Maximum file size: 10 MB
                            </span>

                            <input
                                ref={fileInputRef}
                                id="exam-pdf-file"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={handleFileChange}
                                disabled={uploading}
                            />
                        </label>

                        {selectedFile && (
                            <div className="exam-selected-file">
                                <span>▤</span>

                                <div>
                                    <strong>{selectedFile.name}</strong>
                                    <small>
                                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedFile(null);

                                        if (fileInputRef.current) {
                                            fileInputRef.current.value = "";
                                        }
                                    }}
                                    disabled={uploading}
                                    aria-label="Remove selected PDF"
                                >
                                    ×
                                </button>
                            </div>
                        )}

                        {uploadError && (
                            <div className="exam-upload-error" role="alert">
                                {uploadError}
                            </div>
                        )}

                        {uploadSuccess && (
                            <div className="exam-upload-success" role="status">
                                {uploadSuccess}
                            </div>
                        )}

                        <button
                            type="button"
                            className="exam-upload-button"
                            onClick={() => void handlePdfUpload()}
                            disabled={!selectedFile || uploading}
                        >
                            {uploading ? "Uploading PDF..." : "Upload PDF"}
                        </button>
                    </div>

                    {exam.exam_file_url && pdfUrl ? (
                        <div className="exam-pdf-preview">

                            <div className="exam-pdf-preview-header">
                                <div>
                                    <h3>Uploaded Examination</h3>
                                    <p>Your PDF document is ready.</p>
                                </div>

                                <a
                                    href={pdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="exam-pdf-open-button"
                                >
                                    Open PDF ↗
                                </a>
                            </div>

                            <iframe
                                title="Exam PDF Preview"
                                src={pdfUrl}
                                className="exam-pdf-frame"
                            />
                        </div>
                    ) : (
                        <div className="exam-pdf-empty">
                            No PDF document is available for this examination.
                        </div>
                    )}

                </section>
            )}

            {/* ONLINE EXAM QUESTIONS */}

            {exam.exam_type === "online" && (
                <section className="exam-questions-section">

                    <div className="exam-questions-heading">
                        <div>
                            <span className="exam-resource-eyebrow">
                                ONLINE ASSESSMENT
                            </span>

                            <h2>Question Management</h2>

                            <p>
                                Add, edit, and organize the questions
                                students will answer during this exam.
                            </p>
                        </div>
                    </div>

                    <QuestionManager examId={exam.exam_id} />

                </section>
            )}

        </main>
    );
};

export default ExamDetailsPage;
