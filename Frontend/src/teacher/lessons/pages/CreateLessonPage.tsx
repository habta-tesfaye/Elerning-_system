
import { useEffect, useState } from "react";
import api from "../../../services/api";
import "./CreateLessonPage.css";
interface TeacherCourse {
    course_id: number;
    course_title: string;
    course_code: string;
}

interface LessonFormData {
    course_id: string;
    lesson_title: string;
    lesson_description: string;
    content: string;
    video_url: string;
    file_url: string;
    lesson_order: string;
}

const CreateLessonPage = () => {
    // Available courses belonging to the logged-in teacher
    const [courses, setCourses] = useState<TeacherCourse[]>([]);

    // Lesson form information
    const [formData, setFormData] = useState<LessonFormData>({
        course_id: "",
        lesson_title: "",
        lesson_description: "",
        content: "",
        video_url: "",
        file_url: "",
        lesson_order: "1"
    });

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Load teacher courses when the page opens
    useEffect(() => {
        const loadCourses = async () => {
            try {
                setLoading(true);

                const response = await api.get("/teacher/courses");

                setCourses(response.data.data || []);
            } catch {
                setError("Failed to load your courses.");
            } finally {
                setLoading(false);
            }
        };

        loadCourses();
    }, []);

    // Update form fields
    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Submit a new lesson
    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!formData.course_id) {
            setError("Please select a course.");
            return;
        }

        try {
            setSaving(true);

            // Send the selected course ID as a number
            const lessonData = {
                course_id: Number(formData.course_id),
                lesson_title: formData.lesson_title,
                lesson_description: formData.lesson_description,
                content: formData.content,
                video_url: formData.video_url || null,
                file_url: formData.file_url || null,
                lesson_order: Number(formData.lesson_order)
            };

            await api.post("/teacher/lessons", lessonData);

            setMessage("Lesson created successfully!");

            // Clear form after successful creation
            setFormData({
                course_id: "",
                lesson_title: "",
                lesson_description: "",
                content: "",
                video_url: "",
                file_url: "",
                lesson_order: "1"
            });
        } catch (err: unknown) {
            const responseError = err as {
                response?: {
                    data?: {
                        message?: string;
                        error?: string;
                    };
                };
            };

            setError(
                responseError.response?.data?.message ||
                responseError.response?.data?.error ||
                "Failed to create lesson. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="teacher-create-lesson-page">
            <div className="teacher-create-lesson-header">
                <h2>Create New Lesson</h2>
                <p>Add a lesson to one of your courses.</p>
            </div>

            {message && (
                <div className="lesson-success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="lesson-error-message">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="teacher-lesson-form">

                {/* Select the teacher's course */}
                <div className="lesson-form-group">
                    <label htmlFor="course_id">Select Course</label>

                    <select
                        id="course_id"
                        name="course_id"
                        value={formData.course_id}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    >
                        <option value="">
                            {loading ? "Loading courses..." : "Select a course"}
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

                    {!loading && courses.length === 0 && (
                        <p>No courses found. Create a course first.</p>
                    )}
                </div>

                <div className="lesson-form-group">
                    <label htmlFor="lesson_title">Lesson Title</label>
                    <input
                        id="lesson_title"
                        name="lesson_title"
                        type="text"
                        value={formData.lesson_title}
                        onChange={handleChange}
                        placeholder="Enter lesson title"
                        required
                    />
                </div>

                <div className="lesson-form-group">
                    <label htmlFor="lesson_description">
                        Lesson Description
                    </label>
                    <textarea
                        id="lesson_description"
                        name="lesson_description"
                        value={formData.lesson_description}
                        onChange={handleChange}
                        placeholder="Describe this lesson"
                    />
                </div>

                <div className="lesson-form-group">
                    <label htmlFor="content">Lesson Content</label>
                    <textarea
                        id="content"
                        name="content"
                        value={formData.content}
                        onChange={handleChange}
                        placeholder="Write lesson content"
                        rows={6}
                    />
                </div>

                <div className="lesson-form-group">
                    <label htmlFor="video_url">Video URL</label>
                    <input
                        id="video_url"
                        name="video_url"
                        type="url"
                        value={formData.video_url}
                        onChange={handleChange}
                        placeholder="https://example.com/video"
                    />
                </div>

                <div className="lesson-form-group">
                    <label htmlFor="file_url">File URL</label>
                    <input
                        id="file_url"
                        name="file_url"
                        type="text"
                        value={formData.file_url}
                        onChange={handleChange}
                        placeholder="Enter lesson file URL"
                    />
                </div>

                <div className="lesson-form-group">
                    <label htmlFor="lesson_order">Lesson Order</label>
                    <input
                        id="lesson_order"
                        name="lesson_order"
                        type="number"
                        min="1"
                        value={formData.lesson_order}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={saving || loading || courses.length === 0}
                >
                    {saving ? "Creating Lesson..." : "Create Lesson"}
                </button>
            </form>
        </div>
    );
};

export default CreateLessonPage;
