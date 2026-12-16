
import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import { Link, useParams } from "react-router-dom";

import StudentLayout from "../../components/StudentLayout";

import ExamQuestion from "../components/ExamQuestion";
import ExamTimer from "../components/ExamTimer";

import {
    getStudentExamById,
    startStudentExam,
    submitStudentExam
} from "../services/exams.service";

import type {
    StudentExamDetails,
    ExamAnswers,
    SubmitExamResponse
} from "../services/exams.service";

import "./TakeExamPage.css";

function TakeExamPage() {

    const params = useParams();

    const id = params.id ?? params.examId ?? params.exam_id;

    const examId =
        id && /^\d+$/.test(id) ? Number(id) : NaN;

    const [exam, setExam] =
        useState<StudentExamDetails | null>(null);

    const [answers, setAnswers] =
        useState<ExamAnswers>({});

    const [attemptId, setAttemptId] =
        useState<number | null>(null);

    const [remainingMinutes, setRemainingMinutes] =
        useState(0);

    const [loading, setLoading] = useState(true);
    const [starting, setStarting] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");

    const [result, setResult] =
        useState<SubmitExamResponse | null>(null);

    const submissionStarted = useRef(false);

    // Build the original PDF URL.
    const pdfUrl = exam?.exam_file_url
        ? exam.exam_file_url.startsWith("http")
            ? exam.exam_file_url
            : `http://localhost:5000${
                exam.exam_file_url.startsWith("/") ? "" : "/"
            }${exam.exam_file_url}`
        : null;

    const isPdfExam = exam?.exam_type === "pdf";

    // Load examination details.
    useEffect(() => {

        let isMounted = true;

        const loadExam = async () => {

            if (
                !id ||
                !Number.isSafeInteger(examId) ||
                examId <= 0
            ) {
                setError("Invalid examination ID.");
                setLoading(false);
                return;
            }

            try {

                setLoading(true);
                setError("");
                setExam(null);

                const examData =
                    await getStudentExamById(examId);

                if (!isMounted) {
                    return;
                }

                setExam(examData);

            } catch (err) {

                console.error("Failed to load examination:", err);

                if (isMounted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load examination details."
                    );
                }

            } finally {

                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        void loadExam();

        return () => {
            isMounted = false;
        };

    }, [id, examId]);

    // Update selected answers.
    const handleAnswerChange = useCallback(
        (questionId: number, answer: string) => {

            if (submissionStarted.current) {
                return;
            }

            setAnswers(previous => ({
                ...previous,
                [String(questionId)]: answer
            }));

        },
        []
    );

    // Submit answers.
    const submitAnswers = useCallback(
        async (autoSubmit = false) => {

            if (
                attemptId === null ||
                submissionStarted.current
            ) {
                return;
            }

            if (!autoSubmit) {

                const confirmed = window.confirm(
                    "Are you sure you want to submit your examination?"
                );

                if (!confirmed) {
                    return;
                }
            }

            submissionStarted.current = true;

            setSubmitting(true);
            setError("");

            try {

                const submissionResult =
                    await submitStudentExam(
                        attemptId,
                        answers
                    );

                setResult(submissionResult);

            } catch (err) {

                console.error("Exam submission failed:", err);

                submissionStarted.current = false;

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to submit your examination."
                );

            } finally {

                setSubmitting(false);
            }

        },
        [attemptId, answers]
    );

    const handleSubmit = useCallback(() => {
        void submitAnswers(false);
    }, [submitAnswers]);

    const handleAutoSubmit = useCallback(() => {
        void submitAnswers(true);
    }, [submitAnswers]);

    // Start examination.
    const handleStartExam = async () => {

        if (!exam || starting || attemptId !== null) {
            return;
        }

        if (exam.status !== "published") {
            setError("This examination is not published.");
            return;
        }

        if (isPdfExam && !pdfUrl) {
            setError("The original examination PDF is unavailable.");
            return;
        }

        // Both PDF and online exams now use the exam attempt API.
        if (!exam.questions || exam.questions.length === 0) {
            setError(
                isPdfExam
                    ? "No extracted questions are available yet. The PDF extraction feature must be completed in the backend."
                    : "There are no questions available for this examination."
            );
            return;
        }

        try {

            setStarting(true);
            setError("");

            const response =
                await startStudentExam(exam.exam_id);

            if (
                !response.attemptId ||
                response.attemptId <= 0
            ) {
                throw new Error(
                    "The server did not return a valid attempt ID."
                );
            }

            setAttemptId(response.attemptId);

            setRemainingMinutes(response.durationMinutes);

            setAnswers({});

            submissionStarted.current = false;

        } catch (err) {

            console.error("Failed to start examination:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to start examination."
            );

        } finally {

            setStarting(false);
        }
    };

    const totalQuestions = exam?.questions?.length ?? 0;

    const answeredCount = Object.values(answers).filter(
        answer =>
            typeof answer === "string" &&
            answer.trim() !== ""
    ).length;

    // Loading screen.
    if (loading) {

        return (
            <StudentLayout>
                <div className="take-exam-message">
                    Loading examination...
                </div>
            </StudentLayout>
        );
    }

    // Error screen.
    if (error && !exam) {

        return (
            <StudentLayout>
                <div className="take-exam-message error">

                    <h2>Examination unavailable</h2>

                    <p>{error}</p>

                    <Link to="/student/exams">
                        Back to Examinations
                    </Link>

                </div>
            </StudentLayout>
        );
    }

    if (!exam) {

        return (
            <StudentLayout>
                <div className="take-exam-message">
                    Examination not found.

                    <Link to="/student/exams">
                        Back to Examinations
                    </Link>
                </div>
            </StudentLayout>
        );
    }

    // Submission result.
    if (result) {

        return (
            <StudentLayout>
                <section className="exam-result-card">

                    <div className="exam-result-icon">
                        ✓
                    </div>

                    <h1>Exam Submitted Successfully</h1>

                    <p>
                        Your answers have been submitted to your teacher.
                    </p>

                    <div className="exam-result-details">

                        <div>
                            <span>Objective Marks</span>
                            <strong>{result.objectiveMarks}</strong>
                        </div>

                        <div>
                            <span>Submission Status</span>
                            <strong>{result.status}</strong>
                        </div>

                    </div>

                    {result.requiresManualGrading && (
                        <p className="manual-grading-message">
                            Some answers require manual grading by your teacher.
                        </p>
                    )}

                    <Link
                        to="/student/exams"
                        className="exam-back-button"
                    >
                        Back to Examinations
                    </Link>

                </section>
            </StudentLayout>
        );
    }

    // Instructions before starting.
    if (attemptId === null) {

        return (
            <StudentLayout>
                <section className="exam-instructions-page">

                    <Link
                        to="/student/exams"
                        className="exam-back-link"
                    >
                        ← Back to Examinations
                    </Link>

                    <div className="exam-instructions-card">

                        <span className="exam-page-label">
                            {isPdfExam
                                ? "PDF EXAMINATION"
                                : "ONLINE EXAMINATION"}
                        </span>

                        <h1>{exam.exam_title}</h1>

                        <p>
                            {exam.description ||
                                "No additional instructions provided."}
                        </p>

                        {isPdfExam && (
                            <div className="pdf-exam-original">

                                <h3>Original Examination PDF</h3>

                                <p>
                                    Your teacher uploaded this examination
                                    as a PDF document.
                                </p>

                                {pdfUrl ? (
                                    <>
                                        <iframe
                                            src={pdfUrl}
                                            title="Original examination PDF"
                                            className="exam-pdf-preview"
                                        />

                                        <a
                                            href={pdfUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="student-exam-pdf-link"
                                        >
                                            Open Original PDF
                                        </a>
                                    </>
                                ) : (
                                    <p className="take-exam-error">
                                        PDF file is unavailable.
                                    </p>
                                )}

                            </div>
                        )}

                        <div className="exam-information-grid">

                            <div>
                                <span>Course</span>
                                <strong>
                                    {exam.course_title || "Course information unavailable"}
                                </strong>
                            </div>

                            <div>
                                <span>Duration</span>
                                <strong>
                                    {exam.duration_minutes} minutes
                                </strong>
                            </div>

                            <div>
                                <span>Total Marks</span>
                                <strong>{exam.total_marks}</strong>
                            </div>

                            <div>
                                <span>Total Questions</span>
                                <strong>{totalQuestions}</strong>
                            </div>

                        </div>

                        <div className="exam-rules">

                            <h3>Before you begin</h3>

                            <ul>
                                <li>Read every question carefully.</li>
                                <li>Select the correct answer.</li>
                                <li>Review your answers before submitting.</li>
                                <li>Your answers will be submitted to your teacher.</li>
                                <li>The examination timer starts when you begin.</li>
                            </ul>

                        </div>

                        {error && (
                            <p className="take-exam-error">
                                {error}
                            </p>
                        )}

                        <button
                            type="button"
                            className="start-exam-button"
                            onClick={handleStartExam}
                            disabled={
                                starting ||
                                exam.status !== "published" ||
                                totalQuestions === 0
                            }
                        >
                            {starting
                                ? "Starting Examination..."
                                : totalQuestions === 0
                                    ? "No Extracted Questions Available"
                                    : "Start Examination"}
                        </button>

                    </div>

                </section>
            </StudentLayout>
        );
    }

    // Active examination.
    return (
        <StudentLayout>
            <section className="take-exam-page">

                <header className="take-exam-header">

                    <div>

                        <Link
                            to="/student/exams"
                            className="exam-back-link"
                        >
                            ← Examinations
                        </Link>

                        <h1>{exam.exam_title}</h1>

                        <p>
                            {exam.course_title || "Course"}
                        </p>

                        {isPdfExam && pdfUrl && (
                            <a
                                href={pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="student-exam-pdf-link"
                            >
                                Open Original PDF
                            </a>
                        )}

                    </div>

                    <div className="exam-progress">

                        <span>Answered Questions</span>

                        <strong>
                            {answeredCount} / {totalQuestions}
                        </strong>

                    </div>

                </header>

                <div className="take-exam-main">

                    <div className="take-exam-timer">

                        <ExamTimer
                            durationMinutes={remainingMinutes}
                            onTimeUp={handleAutoSubmit}
                        />

                    </div>

                    {error && (
                        <div className="take-exam-error">
                            {error}
                        </div>
                    )}

                    <div className="take-exam-questions">

                        {exam.questions.map((question, index) => (

                            <ExamQuestion
                                key={question.question_id}
                                question={question}
                                questionNumber={index + 1}
                                answer={
                                    answers[String(question.question_id)] || ""
                                }
                                onAnswerChange={handleAnswerChange}
                                disabled={submitting}
                            />

                        ))}

                    </div>

                    <div className="take-exam-submit-area">

                        <div>

                            <strong>
                                {answeredCount} of {totalQuestions} answered
                            </strong>

                            <p>
                                Review your answers before submitting.
                            </p>

                        </div>

                        <button
                            type="button"
                            className="submit-exam-button"
                            onClick={handleSubmit}
                            disabled={submitting}
                        >
                            {submitting
                                ? "Submitting..."
                                : "Submit Examination"}
                        </button>

                    </div>

                </div>

            </section>
        </StudentLayout>
    );
}

export default TakeExamPage;
