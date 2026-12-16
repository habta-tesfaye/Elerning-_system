
import type { StudentExamQuestion } from "../services/exams.service";
import "./ExamQuestion.css";

interface ExamQuestionProps {
    question: StudentExamQuestion;
    questionNumber: number;
    answer: string;
    onAnswerChange: (questionId: number, answer: string) => void;
    disabled?: boolean;
}

function ExamQuestion({
    question,
    questionNumber,
    answer,
    onAnswerChange,
    disabled = false
}: ExamQuestionProps) {

    const questionType = question.question_type;

    // Convert options into a consistent A/B/C/D format.
    const options: { letter: string; text: string }[] =
        questionType === "true_false"
            ? [
                { letter: "A", text: "True" },
                { letter: "B", text: "False" }
            ]
            : Array.isArray(question.options)
                ? question.options.map((option, index) => ({
                    letter: String.fromCharCode(65 + index),
                    text: String(option)
                }))
                : question.options &&
                    typeof question.options === "object"
                    ? Object.entries(question.options).map(
                        ([letter, text]) => ({
                            letter: letter.toUpperCase(),
                            text: String(text)
                        })
                    )
                    : [];

    const isChoiceQuestion =
        questionType === "multiple_choice" ||
        questionType === "true_false";

    const isWrittenQuestion =
        questionType === "short_answer" ||
        questionType === "essay";

    return (

        <article className="exam-question-card">

            {/* Question header */}
            <div className="exam-question-header">

                <div className="exam-question-number">
                    Question {questionNumber}
                </div>

                <span className="exam-question-marks">
                    {question.marks}{" "}
                    {question.marks === 1 ? "Mark" : "Marks"}
                </span>

            </div>

            {/* Question content */}
            <div className="exam-question-content">

                <h3>
                    {question.question_text}
                </h3>

                {/* Multiple choice and true/false */}
                {isChoiceQuestion && (

                    <div className="exam-question-options">

                        <p className="exam-answer-instruction">
                            Select one answer:
                        </p>

                        {options.length > 0 ? (

                            options.map((option) => {

                                const isSelected =
                                    answer === option.letter;

                                return (

                                    <label
                                        key={`${question.question_id}-${option.letter}`}
                                        className={`exam-option ${
                                            isSelected ? "selected" : ""
                                        }`}
                                    >

                                        <input
                                            type="radio"
                                            name={`question-${question.question_id}`}
                                            value={option.letter}
                                            checked={isSelected}
                                            disabled={disabled}
                                            onChange={() =>
                                                onAnswerChange(
                                                    question.question_id,
                                                    option.letter
                                                )
                                            }
                                        />

                                        <span className="exam-option-letter">
                                            {option.letter}
                                        </span>

                                        <span className="exam-option-text">
                                            {option.text}
                                        </span>

                                        {isSelected && (
                                            <span className="exam-option-check">
                                                ✓
                                            </span>
                                        )}

                                    </label>

                                );

                            })

                        ) : (

                            <p>
                                No answer choices are available for this question.
                            </p>

                        )}

                    </div>

                )}

                {/* Short answer and essay */}
                {isWrittenQuestion && (

                    <div className="exam-written-answer">

                        <label htmlFor={`answer-${question.question_id}`}>

                            {questionType === "essay"
                                ? "Write your essay answer:"
                                : "Write your answer:"}

                        </label>

                        <textarea
                            id={`answer-${question.question_id}`}
                            value={answer}
                            disabled={disabled}
                            rows={questionType === "essay" ? 8 : 3}
                            placeholder={
                                questionType === "essay"
                                    ? "Write your detailed answer here..."
                                    : "Enter your answer here..."
                            }
                            onChange={(event) =>
                                onAnswerChange(
                                    question.question_id,
                                    event.target.value
                                )
                            }
                        />

                    </div>

                )}

                {/* Unsupported question type */}
                {!isChoiceQuestion && !isWrittenQuestion && (

                    <p>
                        This question type is not supported yet.
                    </p>

                )}

            </div>

            {/* Answer status */}
            <div className="exam-question-footer">

                <span>
                    {answer.trim()
                        ? "Answer selected"
                        : "Not answered yet"}
                </span>

            </div>

        </article>

    );
}

export default ExamQuestion;
