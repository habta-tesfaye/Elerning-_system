
import type { Course } from "../services/enrollment.service";
import "./EnrolledCourseCard.css";

interface EnrolledCourseCardProps {
    course: Course;
}

function EnrolledCourseCard({ course }: EnrolledCourseCardProps) {
    const teacherName = [
        course.teacher_first_name,
        course.teacher_middle_name,
        course.teacher_last_name,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <div className="enrolled-course-card">

            <div className="enrolled-course-icon">
                📚
            </div>

            <div className="enrolled-course-content">

                <span className="enrolled-status">
                    ✓ Enrolled
                </span>

                <h3>
                    {course.course_title || "Untitled Course"}
                </h3>

                <p>
                    <strong>Course Code:</strong>{" "}
                    {course.course_code || "N/A"}
                </p>

                {course.category && (
                    <p>
                        <strong>Category:</strong>{" "}
                        {course.category}
                    </p>
                )}

                <p>
                    <strong>Credit Hours:</strong>{" "}
                    {course.credit_hours}
                </p>

                <p>
                    <strong>Teacher:</strong>{" "}
                    {teacherName ||
                        course.teacher_email ||
                        "Not assigned"}
                </p>

                {course.description && (
                    <p className="course-description">
                        {course.description}
                    </p>
                )}

            </div>
        </div>
    );
}

export default EnrolledCourseCard;
