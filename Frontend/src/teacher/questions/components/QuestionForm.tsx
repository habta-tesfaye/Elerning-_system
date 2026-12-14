
import { useState, type FormEvent } from "react";
import {
    createExamQuestion,
    updateExamQuestion,
    uploadQuestionAttachment
} from "../services/questions.service";

import type {
    ExamQuestion,
    QuestionInput,
    QuestionType
} from "../services/questions.service";

import "./QuestionForm.css";

interface QuestionFormProps {
    examId: number;
    initialData?: ExamQuestion;
    onSuccess: () => void;
    onCancel: () => void;
}

function QuestionForm({
    examId,
    initialData,
    onSuccess,
    onCancel
}: QuestionFormProps) {
    const [questionText, setQuestionText] = useState(
        initialData?.question_text ?? ""
    );

    const [questionType, setQuestionType] = useState<QuestionType>(
        initialData?.question_type ?? "multiple_choice"
    );

    const [options, setOptions] = useState<string[]>(
        initialData?.options ?? ["", ""]
    );

    const [correctAnswer, setCorrectAnswer] = useState(
        initialData?.correct_answer ?? ""
    );

    const [marks, setMarks] = useState(
        initialData?.marks ?? 1
    );

    const [questionOrder, setQuestionOrder] = useState(
        initialData?.question_order ?? 1
    );

    const [attachmentUrl, setAttachmentUrl] = useState(
        initialData?.attachment_url ?? ""
    );

    const [attachmentType, setAttachmentType] = useState<
        "pdf" | "image" | "url" | null
    >(initialData?.attachment_type ?? null);

    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleOptionChange = (index: number, value: string) => {
        setOptions((currentOptions) =>
            currentOptions.map((option, i) =>
                i === index ? value : option
            )
        );
    };

    const addOption = () => {
        setOptions((currentOptions) => [...currentOptions, ""]);
    };

    const removeOption = (index: number) => {
        setOptions((currentOptions) =>
            currentOptions.filter((_, i) => i !== index)
        );
    };

    const handleFileUpload = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        try {
            setUploading(true);
            setError("");

            const uploaded = await uploadQuestionAttachment(examId, file);

            setAttachmentUrl(uploaded.attachment_url);
            setAttachmentType(uploaded.attachment_type);
        } catch (err) {
            console.error(err);
            setError("Could not upload the attachment.");
        } finally {
            setUploading(false);
            event.target.value = "";
        }
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");

        if (!questionText.trim()) {
            setError("Please enter the question text.");
            return;
        }

        if (questionType === "multiple_choice") {
            const validOptions = options.filter((option) => option.trim());

            if (validOptions.length < 2) {
                setError("Multiple choice requires at least two options.");
                return;
            }

            if (!validOptions.includes(correctAnswer)) {
                setError("Please select a correct answer from the options.");
                return;
            }
        }

        if (
            questionType !== "essay" &&
            questionType !== "multiple_choice" &&
            !correctAnswer.trim()
        ) {
            setError("Please enter the correct answer.");
            return;
        }

        const questionData: QuestionInput = {
            question_text: questionText.trim(),
            question_type: questionType,
            options:
                questionType === "multiple_choice"
                    ? options.filter((option) => option.trim())
                    : null,
            correct_answer:
                questionType === "essay" ? null : correctAnswer,
            attachment_url: attachmentUrl || null,
            attachment_type: attachmentUrl ? attachmentType : null,
            marks: Number(marks),
            question_order: Number(questionOrder)
        };

        try {
            setSaving(true);

            if (initialData) {
                await updateExamQuestion(
                    examId,
                    initialData.question_id,
                    questionData
                );
            } else {
                await createExamQuestion(examId, questionData);
            }

            onSuccess();
        } catch (err) {
            console.error(err);
            setError("Could not save the question. Please check your information.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <form className="question-form" onSubmit={handleSubmit}>
            <div className="question-form-header">
                <div>
                    <h2>{initialData ? "Edit Question" : "Add New Question"}</h2>
                    <p>Create and manage a question for this exam.</p>
                </div>
            </div>

            {error && <div className="question-form-error">{error}</div>}

            <div className="question-form-group">
                <label htmlFor="questionText">Question Text</label>
                <textarea
                    id="questionText"
                    value={questionText}
                    onChange={(event) => setQuestionText(event.target.value)}
                    placeholder="Enter your question..."
                    rows={4}
                    required
                />
            </div>

            <div className="question-form-row">
                <div className="question-form-group">
                    <label htmlFor="questionType">Question Type</label>
                    <select
                        id="questionType"
                        value={questionType}
                        onChange={(event) => {
                            const type = event.target.value as QuestionType;
                            setQuestionType(type);
                            setCorrectAnswer("");
                        }}
                    >
                        <option value="multiple_choice">Multiple Choice</option>
                        <option value="true_false">True / False</option>
                        <option value="short_answer">Short Answer</option>
                        <option value="essay">Essay</option>
                    </select>
                </div>

                <div className="question-form-group">
                    <label htmlFor="questionMarks">Marks</label>
                    <input
                        id="questionMarks"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={marks}
                        onChange={(event) => setMarks(Number(event.target.value))}
                        required
                    />
                </div>

                <div className="question-form-group">
                    <label htmlFor="questionOrder">Question Order</label>
                    <input
                        id="questionOrder"
                        type="number"
                        min="1"
                        value={questionOrder}
                        onChange={(event) =>
                            setQuestionOrder(Number(event.target.value))
                        }
                        required
                    />
                </div>
            </div>

            {questionType === "multiple_choice" && (
                <div className="question-form-group">
                    <label>Answer Options</label>

                    {options.map((option, index) => (
                        <div className="question-option-row" key={index}>
                            <input
                                type="text"
                                value={option}
                                onChange={(event) =>
                                    handleOptionChange(index, event.target.value)
                                }
                                placeholder={`Option ${index + 1}`}
                            />

                            <button
                                type="button"
                                className="question-remove-option"
                                onClick={() => removeOption(index)}
                                disabled={options.length <= 2}
                            >
                                Remove
                            </button>
                        </div>
                    ))}

                    <button
                        type="button"
                        className="question-add-option"
                        onClick={addOption}
                    >
                        + Add Option
                    </button>

                    <label htmlFor="correctOption">Correct Answer</label>
                    <select
                        id="correctOption"
                        value={correctAnswer}
                        onChange={(event) => setCorrectAnswer(event.target.value)}
                        required
                    >
                        <option value="">Select correct option</option>
                        {options
                            .filter((option) => option.trim())
                            .map((option, index) => (
                                <option value={option} key={index}>
                                    {option}
                                </option>
                            ))}
                    </select>
                </div>
            )}

            {questionType === "true_false" && (
                <div className="question-form-group">
                    <label htmlFor="trueFalseAnswer">Correct Answer</label>
                    <select
                        id="trueFalseAnswer"
                        value={correctAnswer}
                        onChange={(event) => setCorrectAnswer(event.target.value)}
                    >
                        <option value="">Select answer</option>
                        <option value="True">True</option>
                        <option value="False">False</option>
                    </select>
                </div>
            )}

            {questionType === "short_answer" && (
                <div className="question-form-group">
                    <label htmlFor="shortAnswer">Expected Answer</label>
                    <textarea
                        id="shortAnswer"
                        value={correctAnswer}
                        onChange={(event) => setCorrectAnswer(event.target.value)}
                        placeholder="Enter the expected answer..."
                        rows={3}
                    />
                </div>
            )}

            {questionType === "essay" && (
                <div className="question-form-info">
                    Essay questions are intended for manual grading by the teacher.
                </div>
            )}

            <div className="question-form-group">
                <label>Attachment (Optional)</label>
                <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={handleFileUpload}
                    disabled={uploading}
                />

                {uploading && <p>Uploading attachment...</p>}

                {attachmentUrl && (
                    <div className="question-attachment">
                        <span>Attachment added: {attachmentType}</span>
                        <button
                            type="button"
                            onClick={() => {
                                setAttachmentUrl("");
                                setAttachmentType(null);
                            }}
                        >
                            Remove
                        </button>
                    </div>
                )}

                <label htmlFor="attachmentUrl">Or add a resource URL</label>
                <input
                    id="attachmentUrl"
                    type="url"
                    value={attachmentType === "url" ? attachmentUrl : ""}
                    onChange={(event) => {
                        setAttachmentUrl(event.target.value);
                        setAttachmentType(event.target.value ? "url" : null);
                    }}
                    placeholder="https://example.com/resource"
                />
            </div>

            <div className="question-form-actions">
                <button
                    type="button"
                    className="question-cancel-button"
                    onClick={onCancel}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    className="question-save-button"
                    disabled={saving || uploading}
                >
                    {saving
                        ? "Saving..."
                        : initialData
                            ? "Update Question"
                            : "Save Question"}
                </button>
            </div>
        </form>
    );
}

export default QuestionForm;
