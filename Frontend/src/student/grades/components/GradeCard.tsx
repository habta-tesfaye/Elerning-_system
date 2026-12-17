
import { Link } from "react-router-dom";
import type { StudentGrade } from "../services/grades.service";
import "./GradeCard.css";

interface GradeCardProps {
    grade: StudentGrade;
}

function GradeCard({ grade }: GradeCardProps) {
    const obtained = Number(grade.marks_obtained);
    const total = Number(grade.total_marks);

    const percentage =
        total > 0 ? Math.round((obtained / total) * 100) : 0;

    const formattedDate = grade.graded_at
        ? new Date(grade.graded_at).toLocaleDateString()
        : "Not available";

    return (
        <div className="student-grade-card">
            <div className="student-grade-card-header">
                <div>
                    <span className="student-grade-course-code">
                        {grade.course_code}
                    </span>

                    <h3>{grade.course_title}</h3>
                </div>

                <span className="student-grade-percentage">
                    {percentage}%
                </span>
            </div>

            <div className="student-grade-marks">
                <div>
                    <span>Marks Obtained</span>
                    <strong>
                        {obtained} / {total}
                    </strong>
                </div>

                <div>
                    <span>Grade Letter</span>
                    <strong>{grade.grade_letter || "Not assigned"}</strong>
                </div>
            </div>

            <div className="student-grade-progress">
                <div
                    className="student-grade-progress-fill"
                    style={{
                        width: `${Math.min(100, Math.max(0, percentage))}%`
                    }}
                />
            </div>

            {grade.feedback && (
                <div className="student-grade-feedback">
                    <strong>Teacher Feedback</strong>
                    <p>{grade.feedback}</p>
                </div>
            )}

            <div className="student-grade-card-footer">
                <span>Graded: {formattedDate}</span>

                <Link to={`/student/grades/${grade.grade_id}`}>
                    View Details
                </Link>
            </div>
        </div>
    );
}

export default GradeCard;
