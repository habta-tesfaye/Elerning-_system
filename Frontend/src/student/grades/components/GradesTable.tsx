
import { Link } from "react-router-dom";
import type { StudentGrade } from "../services/grades.service";
import "./GradeTable.css";

interface GradeTableProps {
    grades: StudentGrade[];
}

function GradeTable({ grades }: GradeTableProps) {
    const formatDate = (date: string) => {
        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString();
    };

    if (grades.length === 0) {
        return (
            <div className="grade-table-empty">
                <h3>No Grades Available</h3>
                <p>Your teachers have not published any grades yet.</p>
            </div>
        );
    }

    return (
        <div className="grade-table-container">
            <div className="grade-table-heading">
                <h2>My Course Grades</h2>
                <span>{grades.length} graded courses</span>
            </div>

            <div className="grade-table-responsive">
                <table className="student-grade-table">
                    <thead>
                        <tr>
                            <th>Course Code</th>
                            <th>Course Name</th>
                            <th>Marks Obtained</th>
                            <th>Grade</th>
                            <th>Percentage</th>
                            <th>Graded Date</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {grades.map((grade) => {
                            const obtained = Number(grade.marks_obtained);
                            const total = Number(grade.total_marks);

                            const percentage =
                                total > 0
                                    ? Math.round((obtained / total) * 100)
                                    : 0;

                            return (
                                <tr key={grade.grade_id}>
                                    <td>{grade.course_code}</td>

                                    <td>{grade.course_title}</td>

                                    <td>
                                        {obtained} / {total}
                                    </td>

                                    <td>
                                        {grade.grade_letter || "Not assigned"}
                                    </td>

                                    <td>{percentage}%</td>

                                    <td>{formatDate(grade.graded_at)}</td>

                                    <td>
                                        <Link
                                            to={`/student/grades/${grade.grade_id}`}
                                            className="grade-table-view-link"
                                        >
                                            View
                                        </Link>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default GradeTable;
