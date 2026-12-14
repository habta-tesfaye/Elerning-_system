
import { Link } from "react-router-dom";
import {
    BookOpen,
    Eye,
    Pencil,
    Users,
     NotebookTabs
} from "lucide-react";
import "./CourseTable.css";
interface Course {
    course_id: number;
    title?: string;
    course_title?: string;
    code?: string;
    course_code?: string;
    category?: string;
    credits?: number;
    status?: string;
    enrolled_students?: number;
}

interface CourseTableProps {
    courses: Course[];
}

function CourseTable({ courses }: CourseTableProps) {
    if (courses.length === 0) {
        return (
            <div className="teacher-course-empty">
                <BookOpen size={42} />
                <h3>No courses found</h3>
                <p>There are no courses to display.</p>
            </div>
        );
    }

    return (
        <div className="teacher-course-table-wrapper">
            <table className="teacher-course-table">
                <thead>
                    <tr>
                        <th>Course</th>
                        <th>Category</th>
                        <th>Credits</th>
                        <th>Students</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {courses.map((course) => (
                        <tr key={course.course_id}>
                            <td>
                                <div className="teacher-course-name">
                                    <div className="teacher-course-small-icon">
                                        <BookOpen size={20} />
                                    </div>

                                    <div>
                                        <strong>
                                            {course.title ||
                                                course.course_title ||
                                                "Untitled Course"}
                                        </strong>
                                        <span>
                                            {course.code ||
                                                course.course_code ||
                                                "No course code"}
                                        </span>
                                    </div>
                                </div>
                            </td>

                            <td>{course.category || "General"}</td>
                            <td>{course.credits ?? 0}</td>

                            <td>
                                <span className="teacher-course-students">
                                    <Users size={16} />
                                    {course.enrolled_students ?? 0}
                                </span>
                            </td>

                            <td>
                                <span
                                    className={`teacher-course-status ${
                                        (course.status || "draft").toLowerCase()
                                    }`}
                                >
                                    {course.status || "Draft"}
                                </span>
                            </td>

                            <td>
                                <div className="teacher-course-actions">
                                    <Link
                                        to={`/teacher/courses/${course.course_id}`}
                                        title="View course"
                                    >
                                        <Eye size={18} />
                                    </Link>

                                    <Link
                                        to={`/teacher/courses/edit/${course.course_id}`}
                                        title="Edit course"
                                    >
                                        <Pencil size={18} />
                                    </Link>
                                    <Link
    to={`/teacher/gradebook/${course.course_id}`}
    title="View Gradebook"
>
    <NotebookTabs size={18} />
</Link>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default CourseTable;
