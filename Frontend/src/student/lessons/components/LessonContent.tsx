
import type { StudentLesson } from "../services/lessons.service";

import "./LessonContent.css";

interface LessonContentProps {
    lesson: StudentLesson;
}

function LessonContent({ lesson }: LessonContentProps) {
    return (
        <div className="lesson-content-container">

            {/* Lesson description */}
            <section className="lesson-content-section">
                <div className="lesson-content-heading">
                    <span>📖</span>
                    <h2>Lesson Description</h2>
                </div>

                <p>
                    {lesson.lesson_description ||
                        "No lesson description is available."}
                </p>
            </section>

            {/* Main learning material */}
            <section className="lesson-content-section">
                <div className="lesson-content-heading">
                    <span>📝</span>
                    <h2>Learning Material</h2>
                </div>

                <div className="lesson-text-content">
                    {lesson.content ? (
                        <div className="lesson-reading-content">
                            {lesson.content}
                        </div>
                    ) : (
                        <p className="lesson-no-content">
                            No lesson content is available yet.
                            Please check again later.
                        </p>
                    )}
                </div>
            </section>

            {/* Video learning resource */}
            {lesson.video_url && (
                <section className="lesson-resource-card">

                    <div className="lesson-resource-icon">
                        ▶
                    </div>

                    <div className="lesson-resource-information">
                        <h3>Lesson Video</h3>

                        <p>
                            Watch the video to understand this lesson better.
                        </p>
                    </div>

                    <a
                        href={lesson.video_url}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Watch Video ↗
                    </a>

                </section>
            )}

            {/* Downloadable lesson file */}
            {lesson.file_url && (
                <section className="lesson-resource-card">

                    <div className="lesson-resource-icon">
                        📄
                    </div>

                    <div className="lesson-resource-information">
                        <h3>Lesson Document</h3>

                        <p>
                            Open or download the learning document.
                        </p>
                    </div>

                    <a
                        href={lesson.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        View File ↗
                    </a>

                </section>
            )}

            {/* No additional resources */}
            {!lesson.video_url && !lesson.file_url && (
                <div className="lesson-no-resources">
                    <span>📚</span>

                    <p>
                        No additional video or document resources
                        are attached to this lesson.
                    </p>
                </div>
            )}

        </div>
    );
}

export default LessonContent;
