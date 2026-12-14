
import { Link } from "react-router-dom";
import { Edit, Trash2, Eye } from "lucide-react";
import type { TeacherLesson } from "../services/lessons.service";
import "./LessonTable.css";
interface LessonTableProps {
    lessons: TeacherLesson[];
    onDelete: (lessonId: number) => void;
}

const LessonTable = ({ lessons, onDelete }: LessonTableProps) => {
    if (lessons.length === 0) {
        return (
            <div className="lesson-empty">
                No lessons found. Create your first lesson.
            </div>
        );
    }

    return (
        <div className="lesson-table-container">
            <table className="lesson-table">
                <thead>
                    <tr>
                        <th>Order</th>
                        <th>Lesson Title</th>
                        <th>Course</th>
                        <th>Created Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {lessons.map((lesson) => (
                        <tr key={lesson.lesson_id}>
                            <td>{lesson.lesson_order}</td>

                            <td>{lesson.lesson_title}</td>

                            <td>
                                {lesson.course_title || `Course ${lesson.course_id}`}
                            </td>

                            <td>
                                {lesson.created_at
                                    ? new Date(lesson.created_at).toLocaleDateString()
                                    : "N/A"}
                            </td>

                            <td className="lesson-actions">
                                <Link
                                    to={`/teacher/lessons/${lesson.lesson_id}`}
                                    title="View lesson"
                                >
                                    <Eye size={17} />
                                </Link>

                                <Link
                                    to={`/teacher/lessons/edit/${lesson.lesson_id}`}
                                    title="Edit lesson"
                                >
                                    <Edit size={17} />
                                </Link>

                                <button
                                    type="button"
                                    title="Delete lesson"
                                    onClick={() => {
                                        if (
                                            window.confirm(
                                                "Are you sure you want to delete this lesson?"
                                            )
                                        ) {
                                            onDelete(lesson.lesson_id);
                                        }
                                    }}
                                >
                                    <Trash2 size={17} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default LessonTable;
