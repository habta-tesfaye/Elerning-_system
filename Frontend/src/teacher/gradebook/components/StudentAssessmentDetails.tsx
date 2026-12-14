
import type { GradebookStudent } from "../services/gradebook.service";

interface Props {
    student: GradebookStudent;
}

function StudentAssessmentDetails({ student }: Props) {
    const assignmentMarks = Number(student.assignment_marks);
    const assignmentTotal = Number(student.assignment_total_marks);

    const examMarks = Number(student.exam_marks);
    const examTotal = Number(student.exam_total_marks);

    const assignmentPercentage =
        assignmentTotal > 0
            ? (assignmentMarks / assignmentTotal) * 100
            : 0;

    const examPercentage =
        examTotal > 0
            ? (examMarks / examTotal) * 100
            : 0;

    return (
        <div className="student-assessment-details">
            <h3>Student Assessment Details</h3>

            <p>
                <strong>Student:</strong> {student.student_email}
            </p>

            <div>
                <h4>Assignments</h4>
                <p>
                    Marks: {assignmentMarks} / {assignmentTotal}
                </p>
                <p>
                    Performance: {assignmentPercentage.toFixed(2)}%
                </p>
                <p>
                    Graded: {student.graded_assignments} / {student.total_assignments}
                </p>
            </div>

            <div>
                <h4>Exams</h4>
                <p>
                    Marks: {examMarks} / {examTotal}
                </p>
                <p>
                    Performance: {examPercentage.toFixed(2)}%
                </p>
                <p>
                    Graded: {student.graded_exams} / {student.total_exams}
                </p>
            </div>

            <div>
                <h4>Final Grade</h4>
                <p>
                    Marks: {student.final_marks} / {student.final_total_marks}
                </p>
                <p>
                    Letter Grade: {student.grade_letter ?? "Not graded"}
                </p>
                <p>
                    Feedback: {student.feedback ?? "No feedback"}
                </p>
            </div>
        </div>
    );
}

export default StudentAssessmentDetails;
