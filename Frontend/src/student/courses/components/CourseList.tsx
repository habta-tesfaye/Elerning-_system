import type { StudentCourse } from "../services/courses.service";
import CourseCard from "./CourseCard";
import "./CourseList.css";

interface CourseListProps {
    courses: StudentCourse[];
}

function CourseList({ courses }: CourseListProps) {
    if (courses.length === 0) {
        return (
            <div className="course-list-empty">
                <div className="empty-course-icon">📚</div>
                <h3>No Courses Available</h3>
                <p>
                    You have no enrolled courses yet.
                    Your courses will appear here when you enroll.
                </p>
            </div>
        );
    }

    return (
        <div className="student-course-grid">
            {courses.map((course) => (
                <CourseCard
                    key={course.course_id}
                    course={course}
                />
            ))}
        </div>
    );
}

export default CourseList;