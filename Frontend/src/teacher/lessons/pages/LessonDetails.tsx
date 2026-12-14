
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Calendar, Hash } from "lucide-react";
import { useEffect, useState } from "react";

import {
    getTeacherLessonById,
    type TeacherLesson,
} from "../services/lessons.service";

import "./LessonDetails.css";

const LessonDetails = () => {
    const { id } = useParams<{ id: string }>();

    const [lesson, setLesson] = useState<TeacherLesson | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchLesson = async () => {
            try {
                if (!id || !Number.isInteger(Number(id)) || Number(id) < 1) {
                    setError("Invalid lesson ID.");
                    return;
                }

                const response = await getTeacherLessonById(Number(id));

                setLesson(response);
            } catch {
                setError("Failed to load lesson details.");
            } finally {
                setLoading(false);
            }
        };

        void fetchLesson();
    }, [id]);

    if (loading) {
        return (
            <div className="lesson-details">
                Loading lesson...
            </div>
        );
    }

    if (error || !lesson) {
        return (
            <div className="lesson-details">
                <p>{error || "Lesson not found."}</p>

                <Link to="/teacher/lessons">
                    Back to Lessons
                </Link>
            </div>
        );
    }

    return (
        <div className="lesson-details">

            <Link
                to="/teacher/lessons"
                className="lesson-back-link"
            >
                <ArrowLeft size={18} />
                Back to Lessons
            </Link>

            <div className="lesson-details-card">

                <div className="lesson-details-header">
                    <BookOpen size={30} />
                    <h1>{lesson.lesson_title}</h1>
                </div>

                <div className="lesson-details-info">

                    <div>
                        <Hash size={18} />
                        <span>
                            Lesson Order: {lesson.lesson_order}
                        </span>
                    </div>

                    <div>
                        <BookOpen size={18} />
                        <span>
                            Course: {
                                lesson.course_title ||
                                `Course ${lesson.course_id}`
                            }
                        </span>
                    </div>

                    <div>
                        <Calendar size={18} />
                        <span>
                            Created: {
                                lesson.created_at
                                    ? new Date(
                                        lesson.created_at
                                    ).toLocaleDateString()
                                    : "N/A"
                            }
                        </span>
                    </div>

                </div>

                <div className="lesson-details-content">
                    <h2>Lesson Content</h2>

                    <p>
                        {lesson.content ||
                            "No lesson content available."}
                    </p>
                </div>

            </div>
        </div>
    );
};

export default LessonDetails;
