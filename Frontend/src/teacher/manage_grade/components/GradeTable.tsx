
import type { FC } from "react";
import { Pencil, GraduationCap } from "lucide-react";

import "./GradeTable.css";

export interface Grade {
    grade_id: number;
    student_id: number;
    course_id: number;
    student_email: string;
    course_title: string;
    course_code: string;
    total_marks: number;
    marks_obtained: number;
    grade_letter: string | null;
    feedback: string | null;
}

interface GradeTableProps {
    grades: Grade[];
    onEdit: (grade: Grade) => void;
}

const GradeTable: FC<GradeTableProps> = ({
    grades,
    onEdit
}) => {
    const getGradeColor = (letter: string | null) => {
        switch (letter) {
            case "A":
                return "grade-a";
            case "B":
                return "grade-b";
            case "C":
                return "grade-c";
            case "D":
                return "grade-d";
            case "F":
                return "grade-f";
            default:
                return "grade-unassigned";
        }
    };

    return (
        <div className="grade-table-container">
            <div className="grade-table-scroll">
                <table className="grade-table">
                    <thead>
                        <tr>
                            <th>Grade ID</th>
                            <th>Student</th>
                            <th>Course</th>
                            <th>Total Marks</th>
                            <th>Obtained Marks</th>
                            <th>Percentage</th>
                            <th>Automatic Grade</th>
                            <th>Feedback</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {grades.length > 0 ? (
                            grades.map((grade) => {
                                const total = Number(grade.total_marks);
                                const obtained = Number(grade.marks_obtained);

                                const percentage =
                                    total > 0
                                        ? (obtained / total) * 100
                                        : 0;

                                return (
                                    <tr key={grade.grade_id}>
                                        <td>
                                            <span className="grade-id">
                                                #{grade.grade_id}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="grade-student">
                                                <div className="student-avatar">
                                                    <GraduationCap size={20} />
                                                </div>

                                                <div className="student-info">
                                                    <strong>
                                                        {grade.student_email ||
                                                            `Student #${grade.student_id}`}
                                                    </strong>

                                                    <small>
                                                        Student ID: {grade.student_id}
                                                    </small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="grade-course">
                                                <strong>
                                                    {grade.course_title ||
                                                        `Course ${grade.course_id}`}
                                                </strong>

                                                <small>
                                                    {grade.course_code || "-"}
                                                </small>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="marks-value">
                                                {total}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="marks-value obtained">
                                                {obtained}
                                            </span>
                                        </td>

                                        <td>
                                            <strong>
                                                {percentage.toFixed(1)}%
                                            </strong>
                                        </td>

                                        <td>
                                            <span
                                                className={`grade-letter ${getGradeColor(
                                                    grade.grade_letter
                                                )}`}
                                            >
                                                {grade.grade_letter || "Not assigned"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="grade-feedback">
                                                {grade.feedback || "No feedback"}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="grade-edit-btn"
                                                onClick={() => onEdit(grade)}
                                                aria-label={`Edit grade ${grade.grade_id}`}
                                            >
                                                <Pencil size={15} />
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={9}>
                                    <div className="grade-empty">
                                        <GraduationCap size={35} />
                                        <strong>No grades available</strong>
                                        <p>
                                            There are currently no grades
                                            to display.
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default GradeTable;
