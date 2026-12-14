
import { useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

import LessonTable from "../components/LessonTable";
import LessonForm from "../components/LessonForm";

import {
    getTeacherLessons,
    createTeacherLesson,
    deleteTeacherLesson,
    type TeacherLesson,
    type LessonInput,
} from "../services/lessons.service";

import "./TeacherLessons.css";

const TeacherLessons = () => {
    const [lessons, setLessons] = useState<TeacherLesson[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [creating, setCreating] = useState(false);

    // Load all teacher lessons.
    const fetchLessons = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getTeacherLessons();
            setLessons(response);
        } catch (err) {
            console.error("Load lessons error:", err);
            setError("Failed to load lessons.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchLessons();
    }, []);

    // Create a new lesson.
    const handleCreateLesson = async (lessonData: LessonInput) => {
        try {
            setCreating(true);
            setError("");

            await createTeacherLesson({
                course_id: Number(lessonData.course_id),
                lesson_title: lessonData.lesson_title.trim(),
                content: lessonData.content?.trim() || "",
                lesson_order: Number(lessonData.lesson_order || 1),
            });

            setShowForm(false);

            await fetchLessons();
        } catch (err: unknown) {
            console.error("Create lesson error:", err);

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
                    "Failed to create lesson. Check the lesson information."
                );
            } else {
                setError("Failed to create lesson. Please try again.");
            }
        } finally {
            setCreating(false);
        }
    };

    // Delete a lesson.
    const handleDeleteLesson = async (lessonId: number) => {
        try {
            setError("");

            await deleteTeacherLesson(lessonId);

            await fetchLessons();
        } catch (err) {
            console.error("Delete lesson error:", err);
            setError("Failed to delete lesson.");
        }
    };

    return (
        <div className="teacher-lessons">

            <div className="lessons-header">
                <div>
                    <h1>Lesson Management</h1>
                    <p>
                        Create, organize, and manage your course lessons.
                    </p>
                </div>

                <div className="lessons-header-actions">

                    <button
                        type="button"
                        className="lesson-refresh-btn"
                        onClick={() => void fetchLessons()}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        type="button"
                        className="add-lesson-btn"
                        onClick={() => {
                            setError("");
                            setShowForm(!showForm);
                        }}
                        disabled={creating}
                    >
                        <Plus size={18} />
                        Add Lesson
                    </button>

                </div>
            </div>

            {error && (
                <div className="lesson-error">
                    {error}
                </div>
            )}

            {showForm && (
                <LessonForm
                    onSubmit={handleCreateLesson}
                    onCancel={() => setShowForm(false)}
                />
            )}

            <div className="lesson-summary">
                <h3>Total Lessons</h3>
                <strong>{lessons.length}</strong>
            </div>

            {creating && (
                <div className="lesson-loading">
                    Creating lesson...
                </div>
            )}

            {loading ? (
                <div className="lesson-loading">
                    Loading lessons...
                </div>
            ) : (
                <LessonTable
                    lessons={lessons}
                    onDelete={handleDeleteLesson}
                />
            )}

            <div className="lesson-footer">
                <Link to="/teacher/dashboard">
                    Back to Dashboard
                </Link>
            </div>

        </div>
    );
};

export default TeacherLessons;
