
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import LessonForm from "../components/LessonForm";
import "./EditLesson.css";

import {
    getTeacherLessonById,
    updateTeacherLesson,
    type TeacherLesson,
    type LessonInput,
} from "../services/lessons.service";

const EditLesson = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [lesson, setLesson] = useState<TeacherLesson | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load the selected lesson.
    useEffect(() => {
        const fetchLesson = async () => {
            try {
                if (!id || !Number.isInteger(Number(id)) || Number(id) < 1) {
                    setError("Invalid lesson ID.");
                    return;
                }

                const response = await getTeacherLessonById(Number(id));

                setLesson(response);
            } catch (err) {
                console.error("Load lesson error:", err);
                setError("Failed to load lesson.");
            } finally {
                setLoading(false);
            }
        };

        void fetchLesson();
    }, [id]);

    // Update the selected lesson.
    const handleUpdate = async (lessonData: LessonInput) => {
        if (!id) return;

        try {
            setSaving(true);
            setError("");

            await updateTeacherLesson(Number(id), {
                course_id: Number(lessonData.course_id),
                lesson_title: lessonData.lesson_title.trim(),
                content: lessonData.content?.trim() || "",
                lesson_order: Number(lessonData.lesson_order || 1),
            });

            navigate("/teacher/lessons");
        } catch (err: unknown) {
            console.error("Update lesson error:", err);

            if (
                typeof err === "object" &&
                err !== null &&
                "response" in err
            ) {
                const response = (
                    err as {
                        response?: {
                            data?: {
                                message?: string;
                            };
                        };
                    }
                ).response;

                setError(
                    response?.data?.message ||
                    "Failed to update lesson. Please try again."
                );
            } else {
                setError("Failed to update lesson. Please try again.");
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="teacher-lessons">
                Loading lesson...
            </div>
        );
    }

    if (!lesson) {
        return (
            <div className="teacher-lessons">
                <p>{error || "Lesson not found."}</p>

                <Link to="/teacher/lessons">
                    Back to Lessons
                </Link>
            </div>
        );
    }

    return (
        <div className="teacher-lessons">

            <h1>Edit Lesson</h1>

            <p>Update your lesson information below.</p>

            {error && (
                <div className="lesson-error">
                    {error}
                </div>
            )}

            {saving && (
                <p>Updating lesson...</p>
            )}

            <LessonForm
                initialData={lesson}
                onSubmit={handleUpdate}
                onCancel={() => navigate("/teacher/lessons")}
            />

        </div>
    );
};

export default EditLesson;
