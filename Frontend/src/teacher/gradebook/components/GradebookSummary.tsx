
import type { GradebookData } from "../services/gradebook.service";

interface Props {
    data: GradebookData;
}

function GradebookSummary({ data }: Props) {
    const totalAssignments = data.students.reduce(
        (sum, student) => sum + student.total_assignments,
        0
    );

    const totalExams = data.students.reduce(
        (sum, student) => sum + student.total_exams,
        0
    );

    const gradedAssignments = data.students.reduce(
        (sum, student) => sum + student.graded_assignments,
        0
    );

    const gradedExams = data.students.reduce(
        (sum, student) => sum + student.graded_exams,
        0
    );

    return (
        <div className="gradebook-summary">
            <h2>{data.course.course_title}</h2>
            <p>Course Code: {data.course.course_code}</p>

            <div className="summary-cards">
                <div className="summary-card">
                    <h3>Total Students</h3>
                    <p>{data.total_students}</p>
                </div>

                <div className="summary-card">
                    <h3>Assignments</h3>
                    <p>{gradedAssignments} / {totalAssignments} graded</p>
                </div>

                <div className="summary-card">
                    <h3>Exams</h3>
                    <p>{gradedExams} / {totalExams} graded</p>
                </div>
            </div>
        </div>
    );
}

export default GradebookSummary;
