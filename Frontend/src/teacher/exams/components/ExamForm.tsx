
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./ExamForm.css";

import {
    createTeacherExam,
    updateTeacherExam
} from "../services/exams.service";

import type {
    ExamInput,
    TeacherExam,
    ExamType
} from "../services/exams.service";

import { getTeacherCourses } from "../../lessons/services/lessons.service";
import type { TeacherCourse } from "../../lessons/services/lessons.service";

import QuestionManager from "../../questions/components/QuestionManager";

interface ExamFormProps {
    initialData?: TeacherExam;
    onSuccess: () => void;
    onCancel: () => void;
}

const ExamForm = ({
    initialData,
    onSuccess,
    onCancel
}: ExamFormProps) => {
    const [courses, setCourses] = useState<TeacherCourse[]>([]);
    const [courseId, setCourseId] = useState("");
    const [examTitle, setExamTitle] = useState("");
    const [description, setDescription] = useState("");
    const [examType, setExamType] = useState<ExamType>("online");
    const [totalMarks, setTotalMarks] = useState("100");
    const [durationMinutes, setDurationMinutes] = useState("60");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");

    const [loading, setLoading] = useState(false);
    const [coursesLoading, setCoursesLoading] = useState(true);
    const [error, setError] = useState("");

    // Holds the newly created online exam.
    // When this is set, the question manager is displayed.
    const [createdExam, setCreatedExam] = useState<TeacherExam | null>(null);

    // Load courses belonging to the logged-in teacher.
    useEffect(() => {
        let active = true;

        const loadCourses = async () => {
            try {
                setCoursesLoading(true);
                const data = await getTeacherCourses();

                if (active) {
                    setCourses(data);
                }
            } catch (err) {
                console.error("Failed to load teacher courses:", err);

                if (active) {
                    setError("Unable to load your courses. Please try again.");
                }
            } finally {
                if (active) {
                    setCoursesLoading(false);
                }
            }
        };

        void loadCourses();

        return () => {
            active = false;
        };
    }, []);

    // Load existing exam details when editing.
    useEffect(() => {
        if (!initialData) return;

        setCourseId(String(initialData.course_id));
        setExamTitle(initialData.exam_title);
        setDescription(initialData.description ?? "");
        setExamType(initialData.exam_type ?? "online");
        setTotalMarks(String(initialData.total_marks));
        setDurationMinutes(String(initialData.duration_minutes));

        setStartTime(
            initialData.start_time
                ? initialData.start_time.slice(0, 16)
                : ""
        );

        setEndTime(
            initialData.end_time
                ? initialData.end_time.slice(0, 16)
                : ""
        );
    }, [initialData]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");

        const selectedCourse = Number(courseId);
        const marks = Number(totalMarks);
        const duration = Number(durationMinutes);

        if (!selectedCourse || !Number.isInteger(selectedCourse)) {
            setError("Please select a valid course.");
            return;
        }

        if (examTitle.trim().length < 3) {
            setError("Exam title must contain at least 3 characters.");
            return;
        }

        if (!Number.isFinite(marks) || marks <= 0) {
            setError("Total marks must be greater than zero.");
            return;
        }

        if (!Number.isFinite(duration) || duration <= 0) {
            setError("Exam duration must be greater than zero.");
            return;
        }

        if (startTime && endTime && endTime <= startTime) {
            setError("End time must be later than start time.");
            return;
        }

        const examData: ExamInput = {
            course_id: selectedCourse,
            exam_title: examTitle.trim(),
            description: description.trim(),
            exam_type: examType,
            total_marks: marks,
            duration_minutes: duration,
            start_time: startTime || null,
            end_time: endTime || null
        };

        try {
            setLoading(true);

            if (initialData) {
                // Preserve existing exam editing.
                await updateTeacherExam(initialData.exam_id, examData);
                onSuccess();
            } else {
                // Create the exam first.
                const newExam = await createTeacherExam(examData);

                if (newExam.exam_type === "online") {
                    // Open the question manager immediately.
                    setCreatedExam(newExam);
                } else {
                    // PDF exams continue to the existing details page.
                    onSuccess();
                }
            }
        } catch (err: unknown) {
            console.error("Failed to save exam:", err);

            const message =
                typeof err === "object" &&
                err !== null &&
                "response" in err
                    ? (err as {
                        response?: {
                            data?: { message?: string };
                        };
                    }).response?.data?.message
                    : undefined;

            setError(
                message ||
                "Failed to save exam. Please check your information and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // After creating an online exam, show its question manager.
    if (createdExam) {
        return (
            <div className="exam-form-wrapper">
                <div className="exam-question-setup">
                    <div className="exam-question-setup-header">
                        <span className="exam-form-eyebrow">
                            ONLINE EXAM SETUP
                        </span>

                        <h2>Exam Created Successfully</h2>

                        <p>
                            Your exam has been created. Now add the questions
                            that students will answer.
                        </p>
                    </div>

                    <div className="exam-created-summary">
                        <div>
                            <span>Exam Title</span>
                            <strong>{createdExam.exam_title}</strong>
                        </div>

                        <div>
                            <span>Total Marks</span>
                            <strong>{createdExam.total_marks}</strong>
                        </div>

                        <div>
                            <span>Duration</span>
                            <strong>
                                {createdExam.duration_minutes} minutes
                            </strong>
                        </div>

                        <div>
                            <span>Exam Format</span>
                            <strong>Online Exam</strong>
                        </div>
                    </div>

                    <div className="exam-question-instructions">
                        <strong>Next step: Add exam questions</strong>
                        <p>
                            Choose a question type, enter the question,
                            set its marks, and save it. You can add as
                            many questions as you need.
                        </p>
                    </div>

                    <QuestionManager examId={createdExam.exam_id} />

                    <div className="exam-question-finish">
                        <button
                            type="button"
                            className="exam-cancel-button"
                            onClick={onCancel}
                        >
                            Leave Setup
                        </button>

                        <button
                            type="button"
                            className="exam-submit-button"
                            onClick={onSuccess}
                        >
                            Finish and Continue
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="exam-form-wrapper">
            <form className="exam-form" onSubmit={handleSubmit}>
                <div className="exam-form-header">
                    <div>
                        <span className="exam-form-eyebrow">
                            EXAM MANAGEMENT
                        </span>

                        <h2>
                            {initialData ? "Update Exam" : "Create New Exam"}
                        </h2>

                        <p>
                            Set up your exam details and choose how students
                            will complete it.
                        </p>
                    </div>

                    <div className="exam-form-header-icon" aria-hidden="true">
                        <span>✎</span>
                    </div>
                </div>

                {error && (
                    <div className="exam-form-error" role="alert">
                        <span aria-hidden="true">!</span>
                        {error}
                    </div>
                )}

                <div className="exam-form-section">
                    <h3>Basic Information</h3>
                    <p>Choose the course and provide the exam details.</p>

                    <div className="exam-form-grid">
                        <div className="form-group form-group-full">
                            <label htmlFor="course_id">Course</label>

                            <select
                                id="course_id"
                                value={courseId}
                                onChange={(event) => setCourseId(event.target.value)}
                                required
                                disabled={coursesLoading || loading}
                            >
                                <option value="">
                                    {coursesLoading
                                        ? "Loading courses..."
                                        : "Select a course"}
                                </option>

                                {courses.map((course) => (
                                    <option
                                        key={course.course_id}
                                        value={course.course_id}
                                    >
                                        {course.course_code} - {course.course_title}
                                    </option>
                                ))}
                            </select>

                            {!coursesLoading && courses.length === 0 && (
                                <small className="exam-form-hint">
                                    You have no courses yet. Create a course
                                    before creating an exam.
                                </small>
                            )}
                        </div>

                        <div className="form-group form-group-full">
                            <label htmlFor="exam_title">Exam Title</label>

                            <input
                                id="exam_title"
                                type="text"
                                value={examTitle}
                                onChange={(event) => setExamTitle(event.target.value)}
                                placeholder="e.g. Programming Fundamentals Final Exam"
                                minLength={3}
                                maxLength={200}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group form-group-full">
                            <label htmlFor="description">
                                Description <span>(Optional)</span>
                            </label>

                            <textarea
                                id="description"
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                placeholder="Explain the exam instructions, topics, or requirements..."
                                rows={4}
                                disabled={loading}
                            />
                        </div>
                    </div>
                </div>

                <div className="exam-form-divider" />

                <div className="exam-form-section">
                    <h3>Exam Format</h3>
                    <p>Choose how students will take this examination.</p>

                    <div className="exam-type-options">
                        <label
                            className={`exam-type-option ${
                                examType === "online" ? "selected" : ""
                            }`}
                        >
                            <input
                                type="radio"
                                name="exam_type"
                                value="online"
                                checked={examType === "online"}
                                onChange={() => setExamType("online")}
                                disabled={loading}
                            />

                            <span className="exam-type-icon" aria-hidden="true">
                                ◫
                            </span>

                            <span className="exam-type-content">
                                <strong>Online Exam</strong>
                                <small>
                                    Students answer questions on the website.
                                </small>
                            </span>

                            <span className="exam-type-check" aria-hidden="true">
                                ✓
                            </span>
                        </label>

                        <label
                            className={`exam-type-option ${
                                examType === "pdf" ? "selected" : ""
                            }`}
                        >
                            <input
                                type="radio"
                                name="exam_type"
                                value="pdf"
                                checked={examType === "pdf"}
                                onChange={() => setExamType("pdf")}
                                disabled={loading}
                            />

                            <span className="exam-type-icon" aria-hidden="true">
                                ▤
                            </span>

                            <span className="exam-type-content">
                                <strong>PDF Exam</strong>
                                <small>
                                    Students open and read an uploaded PDF exam.
                                </small>
                            </span>

                            <span className="exam-type-check" aria-hidden="true">
                                ✓
                            </span>
                        </label>
                    </div>

                    {examType === "pdf" && (
                        <div className="exam-form-info">
                            <strong>PDF upload comes next</strong>
                            <p>
                                After creating this exam, open its details page
                                to upload the PDF document.
                            </p>
                        </div>
                    )}

                    {examType === "online" && (
                        <div className="exam-form-info">
                            <strong>Question management comes next</strong>
                            <p>
                                After creating this exam, you will immediately
                                be able to add multiple-choice, true/false,
                                short-answer, and essay questions.
                            </p>
                        </div>
                    )}
                </div>

                <div className="exam-form-divider" />

                <div className="exam-form-section">
                    <h3>Marks and Duration</h3>
                    <p>Set the maximum score and the time allowed.</p>

                    <div className="exam-form-grid">
                        <div className="form-group">
                            <label htmlFor="total_marks">Total Marks</label>

                            <input
                                id="total_marks"
                                type="number"
                                min="1"
                                step="1"
                                value={totalMarks}
                                onChange={(event) => setTotalMarks(event.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="duration_minutes">
                                Duration (Minutes)
                            </label>

                            <input
                                id="duration_minutes"
                                type="number"
                                min="1"
                                step="1"
                                value={durationMinutes}
                                onChange={(event) =>
                                    setDurationMinutes(event.target.value)
                                }
                                required
                                disabled={loading}
                            />
                        </div>
                    </div>
                </div>

                <div className="exam-form-divider" />

                <div className="exam-form-section">
                    <h3>Exam Availability</h3>
                    <p>
                        Schedule when students can access the exam. Leave
                        these fields empty if no schedule is required.
                    </p>

                    <div className="exam-form-grid">
                        <div className="form-group">
                            <label htmlFor="start_time">Start Date and Time</label>

                            <input
                                id="start_time"
                                type="datetime-local"
                                value={startTime}
                                onChange={(event) => setStartTime(event.target.value)}
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="end_time">End Date and Time</label>

                            <input
                                id="end_time"
                                type="datetime-local"
                                value={endTime}
                                onChange={(event) => setEndTime(event.target.value)}
                                min={startTime || undefined}
                                disabled={loading}
                            />
                        </div>
                    </div>
                </div>

                <div className="exam-form-actions">
                    <button
                        type="button"
                        className="exam-cancel-button"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="exam-submit-button"
                        disabled={
                            loading ||
                            coursesLoading ||
                            courses.length === 0
                        }
                    >
                        {loading
                            ? "Saving exam..."
                            : initialData
                                ? "Save Changes"
                                : "Create Exam"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ExamForm;
