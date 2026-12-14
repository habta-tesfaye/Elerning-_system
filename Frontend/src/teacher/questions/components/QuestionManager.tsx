
import { useCallback, useEffect, useState } from "react";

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

function QuestionManager({ examId }: QuestionManagerProps) {
    const [questions, setQuestions] = useState<ExamQuestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingQuestion, setEditingQuestion] =
        useState<ExamQuestion | undefined>(undefined);

    const loadQuestions = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getExamQuestions(examId);
            setQuestions(data);
        } catch (err) {
            console.error(err);
            setError("Could not load exam questions.");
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
    };

    const handleEdit = (question: ExamQuestion) => {
        setEditingQuestion(question);
        setShowForm(true);
    };

    const handleDelete = async (questionId: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this question?"
        );

        if (!confirmed) return;

        try {
            await deleteExamQuestion(examId, questionId);
            await loadQuestions();
        } catch (err) {
            console.error(err);
            setError("Could not delete this question.");
        }
    };

    const handleSuccess = async () => {
        setShowForm(false);
        setEditingQuestion(undefined);
        await loadQuestions();
    };

    const totalMarks = questions.reduce(
        (total, question) => total + Number(question.marks),
        0
    );

    return (
        <section className="question-manager">
            <div className="question-manager-header">
                <div>
                    <h2>Exam Questions</h2>
                    <p>
                        Add, edit, organize, and manage questions for this exam.
                    </p>
                </div>

                {!showForm && (
                    <button
                        type="button"
                        className="question-manager-add"
                        onClick={handleAdd}
                    >
                        + Add Question
                    </button>
                )}
            </div>

            <div className="question-manager-stats">
                <div>
                    <span>Total Questions</span>
                    <strong>{questions.length}</strong>
                </div>

                <div>
                    <span>Total Question Marks</span>
                    <strong>{totalMarks}</strong>
                </div>
            </div>

            {showForm && (
                <QuestionForm
                    examId={examId}
                    initialData={editingQuestion}
                    onSuccess={handleSuccess}
                    onCancel={() => {
                        setShowForm(false);
                        setEditingQuestion(undefined);
                    }}
                />
            )}

            {error && (
                <div className="question-manager-error">
                    {error}
                </div>
            )}

            {loading ? (
                <p className="question-manager-message">
                    Loading questions...
                </p>
            ) : questions.length === 0 ? (
                <div className="question-manager-empty">
                    <h3>No questions added yet</h3>
                    <p>Start by adding the first question to this exam.</p>

                    {!showForm && (
                        <button
                            type="button"
                            onClick={handleAdd}
                        >
                            Add First Question
                        </button>
                    )}
                </div>
            ) : (
                <div className="question-manager-list">
                    {questions.map((question) => (
                        <article
                            className="question-manager-card"
                            key={question.question_id}
                        >
                            <div className="question-manager-card-header">
                                <span className="question-manager-number">
                                    Question {question.question_order}
                                </span>

                                <span className="question-manager-type">
                                    {question.question_type.replace(/_/g, " ")}
                                </span>
                            </div>

                            <h3>{question.question_text}</h3>

                            {question.question_type === "multiple_choice" &&
                                question.options && (
                                    <ul className="question-manager-options">
                                        {question.options.map((option, index) => (
                                            <li key={index}>
                                                {option}
                                                {option === question.correct_answer && (
                                                    <strong> — Correct answer</strong>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}

                            {question.question_type !== "essay" && (
                                <p className="question-manager-answer">
                                    <strong>Correct answer:</strong>{" "}
                                    {question.correct_answer || "Not provided"}
                                </p>
                            )}

                            {question.attachment_url && (
                                <p className="question-manager-attachment">
                                    Attachment:{" "}
                                    <a
                                        href={`http://localhost:5000${question.attachment_url}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        View {question.attachment_type}
                                    </a>
                                </p>
                            )}

                            <div className="question-manager-card-footer">
                                <span>{question.marks} marks</span>

                                <div>
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(question)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="question-manager-delete"
                                        onClick={() =>
                                            handleDelete(question.question_id)
                                        }
                                    >
                                        Delete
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
