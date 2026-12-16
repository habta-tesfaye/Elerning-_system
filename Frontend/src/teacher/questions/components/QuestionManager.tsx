
import { useCallback, useEffect, useMemo, useState } from "react";

import QuestionForm from "./QuestionForm";
import {
    getExamQuestions,
    deleteExamQuestion
} from "../services/questions.service";

import type { ExamQuestion } from "../services/questions.service";

import "./QuestionManager.css";

interface QuestionManagerProps {
    examId: number;
}

type QuestionFilter =
    | "all"
    | "multiple_choice"
    | "true_false"
    | "short_answer"
    | "essay";

const questionTypeLabels: Record<string, string> = {
    multiple_choice: "Multiple Choice",
    true_false: "True / False",
    short_answer: "Short Answer",
    essay: "Essay"
};

function QuestionManager({ examId }: QuestionManagerProps) {
    const [questions, setQuestions] = useState<ExamQuestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingQuestion, setEditingQuestion] =
        useState<ExamQuestion | undefined>(undefined);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedFilter, setSelectedFilter] =
        useState<QuestionFilter>("all");
    const [deletingQuestionId, setDeletingQuestionId] =
        useState<number | null>(null);

    const loadQuestions = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getExamQuestions(examId);
            setQuestions(data);
        } catch (err) {
            console.error(err);
            setError("Could not load exam questions. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [examId]);

    useEffect(() => {
        void loadQuestions();
    }, [loadQuestions]);

    const handleAdd = () => {
        setEditingQuestion(undefined);
        setShowForm(true);
        setError("");
    };

    const handleEdit = (question: ExamQuestion) => {
        setEditingQuestion(question);
        setShowForm(true);
        setError("");
    };

    const handleDelete = async (questionId: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this question? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setDeletingQuestionId(questionId);
            setError("");

            await deleteExamQuestion(examId, questionId);
            await loadQuestions();
        } catch (err) {
            console.error(err);
            setError("Could not delete this question. Please try again.");
        } finally {
            setDeletingQuestionId(null);
        }
    };

    const handleSuccess = async () => {
        setShowForm(false);
        setEditingQuestion(undefined);
        await loadQuestions();
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingQuestion(undefined);
    };

    const totalMarks = questions.reduce(
        (total, question) => total + Number(question.marks || 0),
        0
    );

    const questionTypeCounts = useMemo(() => {
        return {
            multiple_choice: questions.filter(
                (question) => question.question_type === "multiple_choice"
            ).length,
            true_false: questions.filter(
                (question) => question.question_type === "true_false"
            ).length,
            short_answer: questions.filter(
                (question) => question.question_type === "short_answer"
            ).length,
            essay: questions.filter(
                (question) => question.question_type === "essay"
            ).length
        };
    }, [questions]);

    const filteredQuestions = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return [...questions]
            .filter((question) => {
                const matchesSearch =
                    !search ||
                    question.question_text.toLowerCase().includes(search);

                const matchesType =
                    selectedFilter === "all" ||
                    question.question_type === selectedFilter;

                return matchesSearch && matchesType;
            })
            .sort(
                (a, b) =>
                    Number(a.question_order) - Number(b.question_order)
            );
    }, [questions, searchTerm, selectedFilter]);

    const getQuestionTypeLabel = (type: string) => {
        return (
            questionTypeLabels[type] ||
            type.replace(/_/g, " ").replace(/\b\w/g, (letter) =>
                letter.toUpperCase()
            )
        );
    };

    return (
        <section className="question-manager">
            <div className="question-manager-header">
                <div className="question-manager-heading">
                    <span className="question-manager-eyebrow">
                        EXAM CONTENT
                    </span>

                    <h2>Question Management</h2>

                    <p>
                        Create, review, and manage the questions included in
                        this online exam.
                    </p>
                </div>

                {!showForm && (
                    <button
                        type="button"
                        className="question-manager-add"
                        onClick={handleAdd}
                    >
                        <span aria-hidden="true">＋</span>
                        Add Question
                    </button>
                )}
            </div>

            <div className="question-manager-stats">
                <div className="question-manager-stat-card">
                    <span className="question-manager-stat-icon">Q</span>
                    <div>
                        <span>Total Questions</span>
                        <strong>{questions.length}</strong>
                    </div>
                </div>

                <div className="question-manager-stat-card">
                    <span className="question-manager-stat-icon">M</span>
                    <div>
                        <span>Total Marks</span>
                        <strong>{totalMarks}</strong>
                    </div>
                </div>

                <div className="question-manager-stat-card">
                    <span className="question-manager-stat-icon">MC</span>
                    <div>
                        <span>Multiple Choice</span>
                        <strong>{questionTypeCounts.multiple_choice}</strong>
                    </div>
                </div>

                <div className="question-manager-stat-card">
                    <span className="question-manager-stat-icon">TF</span>
                    <div>
                        <span>True / False</span>
                        <strong>{questionTypeCounts.true_false}</strong>
                    </div>
                </div>

                <div className="question-manager-stat-card">
                    <span className="question-manager-stat-icon">SA</span>
                    <div>
                        <span>Short Answer</span>
                        <strong>{questionTypeCounts.short_answer}</strong>
                    </div>
                </div>

                <div className="question-manager-stat-card">
                    <span className="question-manager-stat-icon">E</span>
                    <div>
                        <span>Essay</span>
                        <strong>{questionTypeCounts.essay}</strong>
                    </div>
                </div>
            </div>

            {showForm && (
                <div className="question-manager-form-panel">
                    <div className="question-manager-form-heading">
                        <div>
                            <span className="question-manager-eyebrow">
                                {editingQuestion
                                    ? "UPDATE QUESTION"
                                    : "NEW QUESTION"}
                            </span>

                            <h3>
                                {editingQuestion
                                    ? "Edit Exam Question"
                                    : "Add a New Question"}
                            </h3>

                            <p>
                                Choose the question type and enter the
                                appropriate question details.
                            </p>
                        </div>
                    </div>

                    <QuestionForm
                        examId={examId}
                        initialData={editingQuestion}
                        onSuccess={handleSuccess}
                        onCancel={handleCancel}
                    />
                </div>
            )}

            {error && (
                <div className="question-manager-error" role="alert">
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => void loadQuestions()}
                    >
                        Try Again
                    </button>
                </div>
            )}

            <div className="question-manager-toolbar">
                <div>
                    <h3>Exam Questions</h3>
                    <p>
                        {questions.length} question
                        {questions.length === 1 ? "" : "s"} added
                    </p>
                </div>

                <button
                    type="button"
                    className="question-manager-refresh"
                    onClick={() => void loadQuestions()}
                    disabled={loading}
                >
                    <span aria-hidden="true">↻</span>
                    Refresh
                </button>
            </div>

            {!loading && questions.length > 0 && (
                <div className="question-manager-filters">
                    <div className="question-manager-search">
                        <span aria-hidden="true">⌕</span>
                        <input
                            type="search"
                            placeholder="Search questions..."
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                        />
                    </div>

                    <select
                        value={selectedFilter}
                        onChange={(event) =>
                            setSelectedFilter(
                                event.target.value as QuestionFilter
                            )
                        }
                        aria-label="Filter questions by type"
                    >
                        <option value="all">All question types</option>
                        <option value="multiple_choice">
                            Multiple Choice
                        </option>
                        <option value="true_false">True / False</option>
                        <option value="short_answer">Short Answer</option>
                        <option value="essay">Essay</option>
                    </select>
                </div>
            )}

            {loading ? (
                <div className="question-manager-loading">
                    <span className="question-manager-spinner" />
                    <p>Loading exam questions...</p>
                </div>
            ) : questions.length === 0 ? (
                <div className="question-manager-empty">
                    <div className="question-manager-empty-icon">?</div>
                    <h3>No questions added yet</h3>
                    <p>
                        Start building your online exam by adding your first
                        question.
                    </p>

                    {!showForm && (
                        <button
                            type="button"
                            onClick={handleAdd}
                        >
                            ＋ Add First Question
                        </button>
                    )}
                </div>
            ) : filteredQuestions.length === 0 ? (
                <div className="question-manager-no-results">
                    <h3>No matching questions</h3>
                    <p>
                        Try another search term or select a different question
                        type.
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            setSearchTerm("");
                            setSelectedFilter("all");
                        }}
                    >
                        Clear Filters
                    </button>
                </div>
            ) : (
                <div className="question-manager-list">
                    {filteredQuestions.map((question) => (
                        <article
                            className="question-manager-card"
                            key={question.question_id}
                        >
                            <div className="question-manager-card-header">
                                <div className="question-manager-card-labels">
                                    <span className="question-manager-number">
                                        Question {question.question_order}
                                    </span>

                                    <span
                                        className={`question-manager-type question-manager-type-${question.question_type}`}
                                    >
                                        {getQuestionTypeLabel(
                                            question.question_type
                                        )}
                                    </span>
                                </div>

                                <span className="question-manager-marks">
                                    {question.marks}{" "}
                                    {Number(question.marks) === 1
                                        ? "mark"
                                        : "marks"}
                                </span>
                            </div>

                            <h3 className="question-manager-question-text">
                                {question.question_text}
                            </h3>

                            {question.question_type === "multiple_choice" &&
                                question.options && (
                                    <div className="question-manager-options">
                                        <span className="question-manager-section-label">
                                            Answer options
                                        </span>

                                        <ul>
                                            {question.options.map(
                                                (option, index) => {
                                                    const isCorrect =
                                                        option ===
                                                        question.correct_answer;

                                                    return (
                                                        <li
                                                            key={`${question.question_id}-${index}`}
                                                            className={
                                                                isCorrect
                                                                    ? "question-manager-correct-option"
                                                                    : ""
                                                            }
                                                        >
                                                            <span className="question-manager-option-letter">
                                                                {String.fromCharCode(
                                                                    65 + index
                                                                )}
                                                            </span>

                                                            <span>{option}</span>

                                                            {isCorrect && (
                                                                <span className="question-manager-correct-label">
                                                                    Correct
                                                                </span>
                                                            )}
                                                        </li>
                                                    );
                                                }
                                            )}
                                        </ul>
                                    </div>
                                )}

                            {question.question_type === "true_false" && (
                                <div className="question-manager-answer-box">
                                    <span className="question-manager-section-label">
                                        Correct answer
                                    </span>
                                    <strong>
                                        {question.correct_answer ||
                                            "Not provided"}
                                    </strong>
                                </div>
                            )}

                            {question.question_type === "short_answer" && (
                                <div className="question-manager-answer-box">
                                    <span className="question-manager-section-label">
                                        Expected answer
                                    </span>
                                    <strong>
                                        {question.correct_answer ||
                                            "Not provided"}
                                    </strong>
                                </div>
                            )}

                            {question.question_type === "essay" && (
                                <div className="question-manager-essay-note">
                                    <span aria-hidden="true">✎</span>
                                    Essay question — requires manual grading.
                                </div>
                            )}

                            {question.attachment_url && (
                                <div className="question-manager-attachment">
                                    <span aria-hidden="true">📎</span>
                                    <span>
                                        Attachment:{" "}
                                        <a
                                            href={`http://localhost:5000${question.attachment_url}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            View{" "}
                                            {question.attachment_type ||
                                                "attachment"}
                                        </a>
                                    </span>
                                </div>
                            )}

                            <div className="question-manager-card-footer">
                                <span>
                                    Question {question.question_order} ·{" "}
                                    {getQuestionTypeLabel(
                                        question.question_type
                                    )}
                                </span>

                                <div className="question-manager-actions">
                                    <button
                                        type="button"
                                        className="question-manager-edit"
                                        onClick={() => handleEdit(question)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="question-manager-delete"
                                        onClick={() =>
                                            void handleDelete(
                                                question.question_id
                                            )
                                        }
                                        disabled={
                                            deletingQuestionId ===
                                            question.question_id
                                        }
                                    >
                                        {deletingQuestionId ===
                                        question.question_id
                                            ? "Deleting..."
                                            : "Delete"}
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default QuestionManager;
