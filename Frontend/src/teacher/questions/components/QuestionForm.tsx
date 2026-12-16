
import {
    useState,
    type ChangeEvent,
    type FormEvent
} from "react";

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

type AttachmentType = "pdf" | "image" | "url" | null;

const questionTypeDescriptions: Record<QuestionType, string> = {
    multiple_choice: "Students select one correct option from several answers.",
    true_false: "Students choose whether a statement is true or false.",
    short_answer: "Students provide a short written answer.",
    essay: "Students write a detailed response for manual grading."
};

const questionTypeLabels: Record<QuestionType, string> = {
    multiple_choice: "Multiple Choice",
    true_false: "True / False",
    short_answer: "Short Answer",
    essay: "Essay"
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp"
];

function getApiErrorMessage(error: unknown): string {
    if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
    ) {
        const response = (
            error as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            }
        ).response;

        if (response?.data?.message) {
            return response.data.message;
        }
    }

    return "Something went wrong. Please try again.";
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
        initialData?.options?.length
            ? initialData.options
            : ["", ""]
    );

    const [correctAnswer, setCorrectAnswer] = useState(
        initialData?.correct_answer ?? ""
    );

    const [marks, setMarks] = useState<number>(
        Number(initialData?.marks ?? 1)
    );

    const [questionOrder, setQuestionOrder] = useState<number>(
        Number(initialData?.question_order ?? 1)
    );

    const [attachmentUrl, setAttachmentUrl] = useState(
        initialData?.attachment_url ?? ""
    );

    const [attachmentType, setAttachmentType] =
        useState<AttachmentType>(
            initialData?.attachment_type ?? null
        );

    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const isEditing = Boolean(initialData);

    // An uploaded file or resource URL means this is a resource-based
    // question. It does not need multiple-choice options or an answer.
    const hasAttachment = Boolean(attachmentUrl.trim());

    const clearMessages = () => {
        setError("");
        setSuccessMessage("");
    };

    const handleOptionChange = (index: number, value: string) => {
        const oldOption = options[index];

        setOptions((currentOptions) =>
            currentOptions.map((option, i) =>
                i === index ? value : option
            )
        );

        if (oldOption === correctAnswer) {
            setCorrectAnswer(value);
        }

        clearMessages();
    };

    const addOption = () => {
        if (options.length >= 10) {
            setError("You can add a maximum of 10 answer options.");
            return;
        }

        setOptions((currentOptions) => [...currentOptions, ""]);
        clearMessages();
    };

    const removeOption = (index: number) => {
        const removedOption = options[index];

        if (removedOption === correctAnswer) {
            setCorrectAnswer("");
        }

        setOptions((currentOptions) =>
            currentOptions.filter((_, i) => i !== index)
        );

        clearMessages();
    };

    const handleQuestionTypeChange = (type: QuestionType) => {
        setQuestionType(type);
        setCorrectAnswer("");
        clearMessages();

        if (type === "multiple_choice" && options.length < 2) {
            setOptions(["", ""]);
        }
    };

    const handleFileUpload = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!ALLOWED_FILE_TYPES.includes(file.type)) {
            setError("Only PDF, JPG, PNG, and WEBP files are allowed.");
            event.target.value = "";
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError("The attachment must not exceed 10 MB.");
            event.target.value = "";
            return;
        }

        try {
            setUploading(true);
            clearMessages();

            const uploaded = await uploadQuestionAttachment(examId, file);

            setAttachmentUrl(uploaded.attachment_url);
            setAttachmentType(uploaded.attachment_type);

            setSuccessMessage(
                "Attachment uploaded. Answer options are not required for this resource-based question."
            );
        } catch (err) {
            console.error("Question attachment upload failed:", err);
            setError(getApiErrorMessage(err));
        } finally {
            setUploading(false);
            event.target.value = "";
        }
    };

    const handleResourceUrlChange = (value: string) => {
        setAttachmentUrl(value);
        setAttachmentType(value.trim() ? "url" : null);
        clearMessages();
    };

    const removeAttachment = () => {
        setAttachmentUrl("");
        setAttachmentType(null);
        clearMessages();
    };

    const validateForm = (): boolean => {
        // A resource-based question can use a default instruction
        // if the teacher does not enter separate question text.
        if (!hasAttachment && !questionText.trim()) {
            setError("Please enter the question text.");
            return false;
        }

        if (questionText.trim() && questionText.trim().length < 5) {
            setError("Question text must contain at least 5 characters.");
            return false;
        }

        if (questionText.trim().length > 3000) {
            setError("Question text cannot exceed 3000 characters.");
            return false;
        }

        if (!Number.isFinite(marks) || marks <= 0) {
            setError("Marks must be greater than zero.");
            return false;
        }

        if (!Number.isInteger(questionOrder) || questionOrder < 1) {
            setError("Question order must be a positive whole number.");
            return false;
        }

        // Resource-based questions do not require answer options
        // or a correct answer.
        if (hasAttachment) {
            if (attachmentType === "url") {
                try {
                    const parsedUrl = new URL(attachmentUrl);

                    if (
                        parsedUrl.protocol !== "http:" &&
                        parsedUrl.protocol !== "https:"
                    ) {
                        setError("Resource URL must start with http:// or https://.");
                        return false;
                    }
                } catch {
                    setError("Please enter a valid resource URL.");
                    return false;
                }
            }

            return true;
        }

        // Manual Multiple Choice questions require at least two options
        // and one selected correct answer.
        if (questionType === "multiple_choice") {
            const validOptions = options
                .map((option) => option.trim())
                .filter(Boolean);

            if (validOptions.length < 2) {
                setError("Multiple Choice requires at least two answer options.");
                return false;
            }

            if (new Set(validOptions).size !== validOptions.length) {
                setError("Please remove duplicate answer options.");
                return false;
            }

            if (!correctAnswer.trim()) {
                setError("Please select the correct answer.");
                return false;
            }

            if (!validOptions.includes(correctAnswer.trim())) {
                setError("The correct answer must match one of the options.");
                return false;
            }
        }

        if (questionType === "true_false") {
            if (
                correctAnswer !== "True" &&
                correctAnswer !== "False"
            ) {
                setError("Please select True or False as the correct answer.");
                return false;
            }
        }

        if (questionType === "short_answer" && !correctAnswer.trim()) {
            setError("Please enter the expected short answer.");
            return false;
        }

        return true;
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        clearMessages();

        if (saving || uploading) return;

        if (!validateForm()) return;

        /*
         * Backend compatibility:
         * The backend requires options and correct_answer for
         * multiple_choice questions.
         *
         * When a PDF, image, or URL is attached, save the question
         * as essay so the backend does not reject it for missing
         * multiple-choice options or a correct answer.
         */
        const effectiveQuestionType: QuestionType = hasAttachment
            ? "essay"
            : questionType;

        const effectiveQuestionText = questionText.trim() ||
            "Review the attached resource and complete the required task.";

        const questionData: QuestionInput = {
            question_text: effectiveQuestionText,
            question_type: effectiveQuestionType,

            options:
                effectiveQuestionType === "multiple_choice"
                    ? options
                        .map((option) => option.trim())
                        .filter(Boolean)
                    : null,

            correct_answer:
                effectiveQuestionType === "essay"
                    ? null
                    : correctAnswer.trim() || null,

            attachment_url: attachmentUrl.trim() || null,

            attachment_type: attachmentUrl.trim()
                ? attachmentType
                : null,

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
            console.error("Question save failed:", err);
            setError(getApiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form
            className="question-form"
            onSubmit={handleSubmit}
            noValidate
        >
            <div className="question-form-header">
                <div>
                    <span className="question-form-eyebrow">
                        QUESTION BUILDER
                    </span>

                    <h2>
                        {isEditing
                            ? "Edit Exam Question"
                            : "Create New Question"}
                    </h2>

                    <p>
                        Create a question manually or attach a learning
                        resource for students.
                    </p>
                </div>

                <span className="question-form-required-note">
                    * Required fields
                </span>
            </div>

            {error && (
                <div className="question-form-error" role="alert">
                    <span className="question-form-message-icon">!</span>
                    <span>{error}</span>
                </div>
            )}

            {successMessage && (
                <div className="question-form-success" role="status">
                    {successMessage}
                </div>
            )}

            {/* Question details */}

            <div className="question-form-section">
                <div className="question-form-section-heading">
                    <span className="question-form-section-number">01</span>
                    <div>
                        <h3>Question Details</h3>
                        <p>
                            Write the question or instructions students
                            should follow.
                        </p>
                    </div>
                </div>

                <div className="question-form-group">
                    <label htmlFor="questionText">
                        Question Text
                        {!hasAttachment && <span> *</span>}
                        {hasAttachment && (
                            <small> (Optional when a resource is attached)</small>
                        )}
                    </label>

                    <textarea
                        id="questionText"
                        value={questionText}
                        onChange={(event) => {
                            setQuestionText(event.target.value);
                            clearMessages();
                        }}
                        placeholder={
                            hasAttachment
                                ? "Optional: Add instructions for students about this resource..."
                                : "Enter your question here..."
                        }
                        rows={5}
                        maxLength={3000}
                    />

                    <div className="question-form-field-footer">
                        <span>
                            {hasAttachment
                                ? "You can leave this blank and use the attached resource."
                                : "Write a clear and understandable question."}
                        </span>
                        <span>{questionText.length}/3000</span>
                    </div>
                </div>
            </div>

            {/* Question type */}

            <div className="question-form-section">
                <div className="question-form-section-heading">
                    <span className="question-form-section-number">02</span>
                    <div>
                        <h3>Question Type</h3>
                        <p>Choose how students should answer a manual question.</p>
                    </div>
                </div>

                {hasAttachment ? (
                    <div className="question-form-essay-info">
                        <span className="question-form-essay-icon">✓</span>
                        <div>
                            <strong>Resource-based question</strong>
                            <p>
                                An attachment or resource URL is added.
                                Answer options and a correct answer are not
                                required. The question will be saved as an
                                essay-type question.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="question-form-type-grid">
                        {(
                            [
                                "multiple_choice",
                                "true_false",
                                "short_answer",
                                "essay"
                            ] as QuestionType[]
                        ).map((type) => (
                            <button
                                type="button"
                                key={type}
                                className={`question-form-type-card ${
                                    questionType === type
                                        ? "question-form-type-card-active"
                                        : ""
                                }`}
                                onClick={() => handleQuestionTypeChange(type)}
                                aria-pressed={questionType === type}
                            >
                                <span className="question-form-type-icon">
                                    {type === "multiple_choice"
                                        ? "☷"
                                        : type === "true_false"
                                            ? "✓"
                                            : type === "short_answer"
                                                ? "✎"
                                                : "▤"}
                                </span>

                                <strong>{questionTypeLabels[type]}</strong>

                                <small>{questionTypeDescriptions[type]}</small>

                                {questionType === type && (
                                    <span className="question-form-selected">
                                        Selected
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Marks and order */}

            <div className="question-form-section">
                <div className="question-form-section-heading">
                    <span className="question-form-section-number">03</span>
                    <div>
                        <h3>Scoring and Order</h3>
                        <p>Set the marks and position of this question.</p>
                    </div>
                </div>

                <div className="question-form-row">
                    <div className="question-form-group">
                        <label htmlFor="questionMarks">
                            Question Marks <span>*</span>
                        </label>

                        <input
                            id="questionMarks"
                            type="number"
                            min="0.01"
                            max="10000"
                            step="0.01"
                            value={marks}
                            onChange={(event) =>
                                setMarks(Number(event.target.value))
                            }
                            required
                        />

                        <small>Points awarded for this question.</small>
                    </div>

                    <div className="question-form-group">
                        <label htmlFor="questionOrder">
                            Question Order <span>*</span>
                        </label>

                        <input
                            id="questionOrder"
                            type="number"
                            min="1"
                            step="1"
                            value={questionOrder}
                            onChange={(event) =>
                                setQuestionOrder(Number(event.target.value))
                            }
                            required
                        />

                        <small>Position in the exam.</small>
                    </div>
                </div>
            </div>

            {/* Manual multiple choice */}

            {!hasAttachment && questionType === "multiple_choice" && (
                <div className="question-form-section question-form-answer-section">
                    <div className="question-form-section-heading">
                        <span className="question-form-section-number">04</span>
                        <div>
                            <h3>Answer Options</h3>
                            <p>
                                Add at least two options and select the
                                correct answer.
                            </p>
                        </div>
                    </div>

                    <div className="question-form-group">
                        <label>Available Options <span>*</span></label>

                        {options.map((option, index) => (
                            <div className="question-option-row" key={index}>
                                <span className="question-option-letter">
                                    {String.fromCharCode(65 + index)}
                                </span>

                                <input
                                    type="text"
                                    value={option}
                                    onChange={(event) =>
                                        handleOptionChange(index, event.target.value)
                                    }
                                    placeholder={`Enter option ${index + 1}`}
                                    maxLength={500}
                                />

                                <button
                                    type="button"
                                    className="question-remove-option"
                                    onClick={() => removeOption(index)}
                                    disabled={options.length <= 2}
                                    aria-label={`Remove option ${index + 1}`}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}

                        <button
                            type="button"
                            className="question-add-option"
                            onClick={addOption}
                            disabled={options.length >= 10}
                        >
                            + Add Another Option
                        </button>
                    </div>

                    <div className="question-form-group">
                        <label htmlFor="correctOption">
                            Correct Answer <span>*</span>
                        </label>

                        <select
                            id="correctOption"
                            value={correctAnswer}
                            onChange={(event) =>
                                setCorrectAnswer(event.target.value)
                            }
                        >
                            <option value="">Select the correct option</option>

                            {options
                                .filter((option) => option.trim())
                                .map((option, index) => (
                                    <option
                                        value={option}
                                        key={`${index}-${option}`}
                                    >
                                        {option}
                                    </option>
                                ))}
                        </select>

                        <small>
                            Used by the system for automatic grading.
                        </small>
                    </div>
                </div>
            )}

            {/* True / False */}

            {!hasAttachment && questionType === "true_false" && (
                <div className="question-form-section question-form-answer-section">
                    <div className="question-form-section-heading">
                        <span className="question-form-section-number">04</span>
                        <div>
                            <h3>Correct Answer</h3>
                            <p>Select the correct response.</p>
                        </div>
                    </div>

                    <div className="question-form-group">
                        <label>Choose the correct answer <span>*</span></label>

                        <div className="question-form-binary-options">
                            {["True", "False"].map((answer) => (
                                <button
                                    type="button"
                                    key={answer}
                                    className={`question-form-binary-option ${
                                        correctAnswer === answer
                                            ? "question-form-binary-active"
                                            : ""
                                    }`}
                                    onClick={() => setCorrectAnswer(answer)}
                                    aria-pressed={correctAnswer === answer}
                                >
                                    <span>
                                        {answer === "True" ? "✓" : "✕"}
                                    </span>
                                    {answer}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Short answer */}

            {!hasAttachment && questionType === "short_answer" && (
                <div className="question-form-section question-form-answer-section">
                    <div className="question-form-section-heading">
                        <span className="question-form-section-number">04</span>
                        <div>
                            <h3>Expected Answer</h3>
                            <p>Enter the answer used as the grading reference.</p>
                        </div>
                    </div>

                    <div className="question-form-group">
                        <label htmlFor="shortAnswer">
                            Expected Answer <span>*</span>
                        </label>

                        <textarea
                            id="shortAnswer"
                            value={correctAnswer}
                            onChange={(event) =>
                                setCorrectAnswer(event.target.value)
                            }
                            placeholder="Enter the expected answer..."
                            rows={4}
                            maxLength={3000}
                        />
                    </div>
                </div>
            )}

            {/* Essay */}

            {!hasAttachment && questionType === "essay" && (
                <div className="question-form-essay-info">
                    <span className="question-form-essay-icon">✎</span>
                    <div>
                        <strong>Manual Grading Required</strong>
                        <p>
                            Students will write an essay response. The
                            teacher will review and award marks manually.
                        </p>
                    </div>
                </div>
            )}

            {/* Attachments and resource URLs */}

            <div className="question-form-section">
                <div className="question-form-section-heading">
                    <span className="question-form-section-number">05</span>
                    <div>
                        <h3>Learning Resources</h3>
                        <p>
                            Attach a PDF, image, or external resource link.
                            When a resource is added, answer options are
                            not required.
                        </p>
                    </div>
                </div>

                <div className="question-form-group">
                    <label htmlFor="questionAttachment">
                        Upload PDF or Image
                    </label>

                    <div className="question-form-upload-area">
                        <span className="question-form-upload-icon">↑</span>
                        <strong>Choose a file to upload</strong>
                        <small>
                            PDF, JPG, PNG, or WEBP · Maximum 10 MB
                        </small>

                        <input
                            id="questionAttachment"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            onChange={handleFileUpload}
                            disabled={uploading || saving}
                        />
                    </div>

                    {uploading && (
                        <div className="question-form-upload-status">
                            <span className="question-form-spinner" />
                            Uploading attachment...
                        </div>
                    )}

                    {attachmentUrl && attachmentType !== "url" && (
                        <div className="question-attachment">
                            <div>
                                <strong>Attachment uploaded</strong>
                                <span>{attachmentType?.toUpperCase()}</span>
                            </div>

                            <button
                                type="button"
                                onClick={removeAttachment}
                                disabled={saving || uploading}
                            >
                                Remove
                            </button>
                        </div>
                    )}

                    <div className="question-form-url-divider">
                        <span>OR</span>
                    </div>

                    <label htmlFor="attachmentUrl">
                        External Resource URL
                    </label>

                    <input
                        id="attachmentUrl"
                        type="url"
                        value={attachmentType === "url" ? attachmentUrl : ""}
                        onChange={(event) =>
                            handleResourceUrlChange(event.target.value)
                        }
                        placeholder="https://example.com/resource"
                        disabled={saving || uploading}
                    />

                    <small>
                        Add a link to an external learning resource if needed.
                    </small>

                    {attachmentType === "url" && attachmentUrl && (
                        <div className="question-attachment">
                            <div>
                                <strong>Resource URL added</strong>
                                <span>LINK</span>
                            </div>

                            <button
                                type="button"
                                onClick={removeAttachment}
                                disabled={saving}
                            >
                                Remove
                            </button>
                        </div>
                    )}

                    {hasAttachment && (
                        <div className="question-form-essay-info">
                            <span className="question-form-essay-icon">✓</span>
                            <div>
                                <strong>Resource mode enabled</strong>
                                <p>
                                    You can save this question without adding
                                    answer options or selecting a correct answer.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Form actions */}

            <div className="question-form-actions">
                <button
                    type="button"
                    className="question-cancel-button"
                    onClick={onCancel}
                    disabled={saving || uploading}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    className="question-save-button"
                    disabled={saving || uploading}
                >
                    {saving
                        ? "Saving Question..."
                        : uploading
                            ? "Uploading..."
                            : isEditing
                                ? "Update Question"
                                : "Save Question"}
                </button>
            </div>
        </form>
    );
}

export default QuestionForm;
