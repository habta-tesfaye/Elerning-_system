import { Link } from "react-router-dom";
import type { StudentCourse } from "../services/courses.service";
import "./CourseCard.css";

interface CourseCardProps {
    course: StudentCourse;
}

function CourseCard({ course }: CourseCardProps) {
    const isPublished = course.status?.toLowerCase() === "published";

    return (
        <article className="student-course-card">

            <div className="course-card-image">
                {course.course_image ? (
                    <img
                        src={course.course_image}
                        alt={course.course_title}
                    />
                ) : (
                    <div className="course-image-placeholder">
                        <span>📚</span>
                        <p>E-Learning Course</p>
                    </div>
                )}

                <span
                    className={`course-status ${
                        isPublished ? "published" : "other-status"
                    }`}
                >
                    {course.status}
                </span>
            </div>

            <div className="course-card-content">

                <div className="course-card-category">
                    {course.category || "General"}
                </div>

                <h3>{course.course_title}</h3>

                <p className="course-card-code">
                    Course Code: {course.course_code}
                </p>

                <p className="course-card-description">
                    {course.description ||
                        "Explore this course and continue developing your knowledge and skills."}
                </p>

                <div className="course-card-information">
                    <div>
                        <span>Credit Hours</span>
                        <strong>{course.credit_hours}</strong>
                    </div>

                    <div>
                        <span>Course Status</span>
                        <strong>{course.status}</strong>
                    </div>
                </div>

                <div className="course-card-footer">
                    <Link
                        to={`/student/courses/${course.course_id}`}
                        className="course-view-button"
                    >
                        View Course
                        <span>→</span>
                    </Link>
                </div>

            </div>
        </article>
    );
}

export default CourseCard;