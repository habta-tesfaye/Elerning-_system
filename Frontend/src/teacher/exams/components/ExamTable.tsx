
import type { TeacherExam, ExamStatus as ExamStatusType } from "../services/exams.service";
import ExamStatus from "./ExamStatus";
import "./ExamTable.css";

interface ExamTableProps {
    exams: TeacherExam[];
    onView: (examId: number) => void;
    onEdit: (examId: number) => void;
    onStatusChange: (examId: number, status: ExamStatusType) => void;
    onDelete: (examId: number) => void;
}

const ExamTable = ({
    exams,
    onView,
    onEdit,
    onStatusChange,
    onDelete
}: ExamTableProps) => {

    if (exams.length === 0) {
        return <p className="no-exams">No exams found.</p>;
    }

    return (
        <div className="exam-table-container">
            <table className="exam-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Exam Title</th>
                        <th>Course ID</th>
                        <th>Total Marks</th>
                        <th>Duration</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {exams.map((exam) => (
                        <tr key={exam.exam_id}>
                            <td>{exam.exam_id}</td>
                            <td>{exam.exam_title}</td>
                            <td>{exam.course_id}</td>
                            <td>{exam.total_marks}</td>
                            <td>{exam.duration_minutes} minutes</td>
                            <td>
                                <ExamStatus status={exam.status} />
                            </td>
                            <td className="exam-actions">
                                <button onClick={() => onView(exam.exam_id)}>
                                    View
                                </button>

                                <button onClick={() => onEdit(exam.exam_id)}>
                                    Edit
                                </button>

                                {exam.status === "draft" && (
                                    <button
                                        onClick={() =>
                                            onStatusChange(exam.exam_id, "published")
                                        }
                                    >
                                        Publish
                                    </button>
                                )}

                                {exam.status === "published" && (
                                    <button
                                        onClick={() =>
                                            onStatusChange(exam.exam_id, "closed")
                                        }
                                    >
                                        Close
                                    </button>
                                )}

                                <button
                                    className="delete-exam-button"
                                    onClick={() => onDelete(exam.exam_id)}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ExamTable;
