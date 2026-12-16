
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import StudentLayout from "../../components/StudentLayout";
import LessonContent from "../components/LessonContent";

import {
    getStudentLessonById,
    type StudentLesson,
} from "../services/lessons.service";

import "./LessonDetailsPage.css";

function LessonDetailsPage() {
    const { id } = useParams<{ id: string }>();

    const [lesson, setLesson] = useState<StudentLesson | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load one lesson using its ID.
    const loadLesson = useCallback(async () => {
        const lessonId = Number(id);

        if (
            !id ||
            !Number.isInteger(lessonId) ||
            lessonId <= 0
        ) {
            setLesson(null);
            setError("Invalid lesson ID. Please select a valid lesson.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");
            setLesson(null);

            const data = await getStudentLessonById(lessonId);

            setLesson(data);
        } catch (err) {
            console.error("Student lesson details error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load this lesson. It may not exist or you may not be enrolled in its course."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        void loadLesson();
    }, [loadLesson]);

    return (
        <StudentLayout>
            <div className="student-lesson-details-page">

                {/* Breadcrumb navigation */}
                <div className="lesson-details-breadcrumb">
                    <Link to="/student/dashboard">
                        Dashboard
                    </Link>

                    <span>/</span>

                    <Link to="/student/lessons">
                        My Lessons
                    </Link>

                    <span>/</span>

                    <span>Lesson Details</span>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="lesson-details-loading">
                        <div className="lesson-details-spinner"></div>

                        <h2>Loading Lesson</h2>

                        <p>
                            Please wait while we retrieve your lesson materials.
                        </p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="lesson-details-error">
                        <div className="lesson-details-error-icon">
                            !
                        </div>

                        <h2>Unable to Open Lesson</h2>

                        <p>{error}</p>

                        <div>
                            <button
                                type="button"
                                onClick={() => void loadLesson()}
                            >
                                Try Again
                            </button>

                            <Link to="/student/lessons">
                                Back to Lessons
                            </Link>
                        </div>
                    </div>
                )}

                {/* Lesson details */}
                {!loading && !error && lesson && (
                    <>
                        <div className="lesson-details-hero">

                            <span>
                                YOUR LEARNING MATERIAL
                            </span>

                            <div className="lesson-details-order">
                                LESSON {lesson.lesson_order || 1}
                            </div>

                            <h1>
                                {lesson.lesson_title || "Untitled Lesson"}
                            </h1>

                            <p>
                                {lesson.lesson_description ||
                                    "Explore this lesson and develop your knowledge."}
                            </p>

                            <div className="lesson-details-meta">

                                <span>
                                    Course:{" "}
                                    {lesson.course_title ||
                                        `Course #${lesson.course_id}`}
                                </span>

                                {lesson.course_code && (
                                    <span>
                                        {lesson.course_code}
                                    </span>
                                )}

                            </div>
                        </div>

                        <div className="lesson-details-main">

                            <div className="lesson-details-section-title">
                                <h2>Lesson Materials</h2>

                                <p>
                                    Read the lesson content and access
                                    the available learning resources.
                                </p>
                            </div>

                            <LessonContent lesson={lesson} />

                            <div className="lesson-details-bottom">

                                <Link to="/student/lessons">
                                    ← Back to My Lessons
                                </Link>

                                <span>
                                    Keep learning, one lesson at a time.
                                </span>

                            </div>
                        </div>
                    </>
                )}

            </div>
        </StudentLayout>
    );
}

export default LessonDetailsPage;
