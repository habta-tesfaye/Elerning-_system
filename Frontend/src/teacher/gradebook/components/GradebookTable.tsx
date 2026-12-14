
import type { GradebookStudent } from "../services/gradebook.service";

interface Props {
    students: GradebookStudent[];
    onSelectStudent: (student: GradebookStudent) => void;
}

function GradebookTable({ students, onSelectStudent }: Props) {
    if (students.length === 0) {
        return <p>No students found in this course.</p>;
    }

    return (
        <div className="gradebook-table">
            <h3>Student Gradebook</h3>

            <table>
                <thead>
                    <tr>
                        <th>Student Email</th>
                        <th>Assignments</th>
                        <th>Exams</th>
                        <th>Final Marks</th>
                        <th>Grade</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {students.map((student) => (
                        <tr key={student.student_id}>
                            <td>{student.student_email}</td>

                            <td>
                                {student.assignment_marks} / {student.assignment_total_marks}
                            </td>

                            <td>
                                {student.exam_marks} / {student.exam_total_marks}
                            </td>

                            <td>
                                {student.final_marks} / {student.final_total_marks}
                            </td>

                            <td>
                                {student.grade_letter ?? "Not graded"}
                            </td>

                            <td>
                                <button
                                    type="button"
                                    onClick={() => onSelectStudent(student)}
                                >
                                    View Details
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default GradebookTable;
