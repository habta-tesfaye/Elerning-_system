
import { useEffect, useState } from "react";
import "./ExamForm.css";

import {
    createTeacherExam,
    updateTeacherExam
} from "../services/exams.service";

import type {
    ExamInput,
    TeacherExam
} from "../services/exams.service";

import {
    getTeacherCourses
} from "../../lessons/services/lessons.service";

import type {
    TeacherCourse
} from "../../lessons/services/lessons.service";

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
    const [totalMarks, setTotalMarks] = useState("100");
    const [durationMinutes, setDurationMinutes] = useState("60");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Load teacher courses
    useEffect(() => {
        const loadCourses = async () => {
            try {
                const data = await getTeacherCourses();
                setCourses(data);
            } catch (err) {
                console.error("Failed to load courses:", err);
                setError("Failed to load your courses.");
            }
        };

        loadCourses();
    }, []);

    // Load existing exam when editing
    useEffect(() => {
        if (initialData) {
            setCourseId(String(initialData.course_id));
            setExamTitle(initialData.exam_title);
            setDescription(initialData.description || "");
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
        }
    }, [initialData]);

    // Submit exam form
    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const marks = Number(totalMarks);
        const duration = Number(durationMinutes);
        const selectedCourse = Number(courseId);

        if (!selectedCourse || !examTitle.trim()) {
            setError("Please select a course and enter an exam title.");
            return;
        }

        if (
            !Number.isFinite(marks) ||
            !Number.isFinite(duration) ||
            marks <= 0 ||
            duration <= 0
        ) {
            setError("Marks and duration must be greater than zero.");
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
            total_marks: marks,
            duration_minutes: duration,
            start_time: startTime || null,
            end_time: endTime || null
        };

        try {
            setLoading(true);
            setError("");

            if (initialData) {
                await updateTeacherExam(
                    initialData.exam_id,
                    examData
                );
            } else {
                await createTeacherExam(examData);
            }

            onSuccess();
        } catch (err) {
            console.error("Failed to save exam:", err);
            setError("Failed to save exam. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="exam-form" onSubmit={handleSubmit}>
            <h2>
                {initialData ? "Edit Exam" : "Create New Exam"}
            </h2>

            {error && (
                <div className="exam-form-error">
                    {error}
                </div>
            )}

            <div className="form-group">
                <label htmlFor="course_id">Select Course</label>

                <select
                    id="course_id"
                    value={courseId}
                    onChange={(event) => setCourseId(event.target.value)}
                    required
                >
                    <option value="">Choose a course</option>
{courses.map((course) => (
    <option
        key={course.course_id}
        value={course.course_id}
    >
        {course.course_code} - {course.course_title}
    </option>
))}
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="exam_title">Exam Title</label>

                <input
                    id="exam_title"
                    type="text"
                    value={examTitle}
                    onChange={(event) => setExamTitle(event.target.value)}
                    placeholder="Enter exam title"
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="description">Description</label>

                <textarea
                    id="description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Enter exam description"
                    rows={4}
                />
            </div>

            <div className="form-group">
                <label htmlFor="total_marks">Total Marks</label>

                <input
                    id="total_marks"
                    type="number"
                    min="1"
                    value={totalMarks}
                    onChange={(event) => setTotalMarks(event.target.value)}
                    required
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
                    value={durationMinutes}
                    onChange={(event) =>
                        setDurationMinutes(event.target.value)
                    }
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="start_time">Start Time</label>

                <input
                    id="start_time"
                    type="datetime-local"
                    value={startTime}
                    onChange={(event) => setStartTime(event.target.value)}
                />
            </div>

            <div className="form-group">
                <label htmlFor="end_time">End Time</label>

                <input
                    id="end_time"
                    type="datetime-local"
                    value={endTime}
                    onChange={(event) => setEndTime(event.target.value)}
                />
            </div>

            <div className="exam-form-actions">
                <button type="submit" disabled={loading}>
                    {loading
                        ? "Saving..."
                        : initialData
                            ? "Update Exam"
                            : "Create Exam"}
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default ExamForm;
