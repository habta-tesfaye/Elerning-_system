
import type { StudentGrade } from "../services/grades.service";
import "./GradeSummary.css";

interface GradeSummaryProps {
    grades: StudentGrade[];
}

function GradeSummary({ grades }: GradeSummaryProps) {
    const totalCourses = grades.length;

    const totalObtained = grades.reduce(
        (sum, grade) => sum + Number(grade.marks_obtained || 0),
        0
    );

    const totalPossible = grades.reduce(
        (sum, grade) => sum + Number(grade.total_marks || 0),
        0
    );

    const averagePercentage =
        totalPossible > 0
            ? Math.round((totalObtained / totalPossible) * 100)
            : 0;

    return (
        <div className="grade-summary-container">
            <div className="grade-summary-card">
                <span>Total Graded Courses</span>
                <h2>{totalCourses}</h2>
                <p>Courses with published grades</p>
            </div>

            <div className="grade-summary-card">
                <span>Total Marks Obtained</span>
                <h2>
                    {totalObtained} / {totalPossible}
                </h2>
                <p>Marks across graded courses</p>
            </div>

            <div className="grade-summary-card">
                <span>Average Percentage</span>
                <h2>{averagePercentage}%</h2>
                <p>Overall graded performance</p>
            </div>
        </div>
    );
}

export default GradeSummary;
