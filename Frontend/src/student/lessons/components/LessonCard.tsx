
import { Link } from "react-router-dom";

import type { StudentLesson } from "../services/lessons.service";

import "./LessonCard.css";

interface LessonCardProps {
    lesson: StudentLesson;
}

function LessonCard({ lesson }: LessonCardProps) {
    const hasVideo = Boolean(lesson.video_url);
    const hasFile = Boolean(lesson.file_url);
    const hasContent = Boolean(lesson.content);

    return (
        <article className="student-lesson-card">

            {/* Lesson card header */}
            <div className="lesson-card-top">
                <div className="lesson-card-icon">
                    📖
                </div>

                <span className="lesson-order">
                    Lesson {lesson.lesson_order || 1}
                </span>
            </div>

            {/* Lesson information */}
            <div className="lesson-card-body">

                <span className="lesson-course-name">
                    {lesson.course_title ||
                        `Course #${lesson.course_id}`}
                </span>

                <h3>
                    {lesson.lesson_title || "Untitled Lesson"}
                </h3>

                <p>
                    {lesson.lesson_description ||
                        "Open this lesson to explore its learning materials."}
                </p>

                {/* Learning material indicators */}
                <div className="lesson-material-indicators">

                    {hasContent && (
                        <span className="lesson-material-tag">
                            📝 Reading
                        </span>
                    )}

                    {hasVideo && (
                        <span className="lesson-material-tag">
                            ▶ Video
                        </span>
                    )}

                    {hasFile && (
                        <span className="lesson-material-tag">
                            📎 Attachment
                        </span>
                    )}

                    {!hasContent && !hasVideo && !hasFile && (
                        <span className="lesson-material-tag">
                            📚 Lesson
                        </span>
                    )}

                </div>
            </div>

            {/* Lesson card footer */}
            <div className="lesson-card-footer">

                <span className="lesson-card-code">
                    {lesson.course_code || "Learning Material"}
                </span>

                <Link
                    to={`/student/lessons/${lesson.lesson_id}`}
                    className="lesson-open-button"
                >
                    Open Lesson <span>→</span>
                </Link>

            </div>

        </article>
    );
}

export default LessonCard;
