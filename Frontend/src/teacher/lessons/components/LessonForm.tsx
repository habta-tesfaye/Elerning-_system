
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import type { TeacherLesson } from "../services/lessons.service";
import api from "../../../services/api";

interface TeacherCourse {
    course_id: number;
    course_title: string;
    course_code: string;
}

interface LessonFormProps {
    initialData?: TeacherLesson;
    onSubmit: (lessonData: {
        course_id: number;
        lesson_title: string;
        content: string;
        lesson_order: number;
    }) => void;
    onCancel: () => void;
}

const LessonForm = ({
    initialData,
    onSubmit,
    onCancel,
}: LessonFormProps) => {
    const [courses, setCourses] = useState<TeacherCourse[]>([]);
    const [courseId, setCourseId] = useState("");
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [lessonOrder, setLessonOrder] = useState("1");

    const [loadingCourses, setLoadingCourses] = useState(true);
    const [error, setError] = useState("");

    // Load all courses belonging to the logged-in teacher.
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                setLoadingCourses(true);
                setError("");

                const response = await api.get("/teacher/courses");

                setCourses(response.data.data || []);
            } catch (err) {
                console.error("Load courses error:", err);
                setError("Failed to load your courses.");
            } finally {
                setLoadingCourses(false);
            }
        };

        void fetchCourses();
    }, []);

    // Load existing lesson information when editing.
    useEffect(() => {
        if (initialData) {
            setCourseId(String(initialData.course_id));
            setTitle(initialData.lesson_title);
            setContent(initialData.content || "");
            setLessonOrder(String(initialData.lesson_order));
        } else {
            setCourseId("");
            setTitle("");
            setContent("");
            setLessonOrder("1");
        }
    }, [initialData]);

    // Submit lesson information.
    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!courseId || !title.trim() || !content.trim()) {
            setError("Please complete all required fields.");
            return;
        }

        setError("");

        onSubmit({
            course_id: Number(courseId),
            lesson_title: title.trim(),
            content: content.trim(),
            lesson_order: Number(lessonOrder),
        });
    };

    return (
        <form className="lesson-form" onSubmit={handleSubmit}>
            <h2>
                {initialData ? "Edit Lesson" : "Create New Lesson"}
            </h2>

            {error && (
                <div className="lesson-error">
                    {error}
                </div>
            )}

            {/* Select an existing teacher course */}
            <label htmlFor="courseId">Select Course</label>

            <select
                id="courseId"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                required
                disabled={loadingCourses}
            >
                <option value="">
                    {loadingCourses
                        ? "Loading courses..."
                        : "Select your course"}
                </option>

                {courses.map((course) => (
                    <option
                        key={course.course_id}
                        value={course.course_id}
                    >
                        {course.course_title} ({course.course_code})
                    </option>
                ))}
            </select>

            {!loadingCourses && courses.length === 0 && (
                <p>No courses found. Please create a course first.</p>
            )}

            <label htmlFor="lessonTitle">Lesson Title</label>
            <input
                id="lessonTitle"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter lesson title"
                required
            />

            <label htmlFor="lessonContent">Lesson Content</label>
            <textarea
                id="lessonContent"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write lesson content..."
                required
            />

            <label htmlFor="lessonOrder">Lesson Order</label>
            <input
                id="lessonOrder"
                type="number"
                value={lessonOrder}
                onChange={(e) => setLessonOrder(e.target.value)}
                min="1"
                required
            />

            <div className="lesson-form-actions">
                <button
                    type="submit"
                    className="lesson-save-btn"
                    disabled={loadingCourses || courses.length === 0}
                >
                    {initialData ? "Update Lesson" : "Create Lesson"}
                </button>

                <button
                    type="button"
                    className="lesson-cancel-btn"
                    onClick={onCancel}
                >
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default LessonForm;
