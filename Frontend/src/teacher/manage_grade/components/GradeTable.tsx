
import type { FC } from "react";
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
    grade_letter: string;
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
    return (
        <div className="overflow-x-auto rounded-lg bg-white shadow">

            <table className="w-full border-collapse text-left">

                <thead className="bg-gray-100">
                    <tr>
                        <th className="p-3">ID</th>
                        <th className="p-3">Student</th>
                        <th className="p-3">Course</th>
                        <th className="p-3">Total Marks</th>
                        <th className="p-3">Obtained Marks</th>
                        <th className="p-3">Grade</th>
                        <th className="p-3">Feedback</th>
                        <th className="p-3">Action</th>
                    </tr>
                </thead>

                <tbody>
                    {grades.length > 0 ? (
                        grades.map((grade) => (
                            <tr
                                key={grade.grade_id}
                                className="border-b hover:bg-gray-50"
                            >
                                <td className="p-3">
                                    {grade.grade_id}
                                </td>

                                <td className="p-3">
                                    {grade.student_email}
                                </td>

                                <td className="p-3">
                                    <div>{grade.course_title}</div>
                                    <small className="text-gray-500">
                                        {grade.course_code}
                                    </small>
                                </td>

                                <td className="p-3">
                                    {grade.total_marks}
                                </td>

                                <td className="p-3">
                                    {grade.marks_obtained}
                                </td>

                                <td className="p-3 font-semibold">
                                    {grade.grade_letter}
                                </td>

                                <td className="p-3">
                                    {grade.feedback || "No feedback"}
                                </td>

                                <td className="p-3">
                                    <button
                                        onClick={() => onEdit(grade)}
                                        className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                                    >
                                        Edit
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td
                                colSpan={8}
                                className="p-5 text-center text-gray-500"
                            >
                                No grades available.
                            </td>
                        </tr>
                    )}
                </tbody>

            </table>
        </div>
    );
};

export default GradeTable;
