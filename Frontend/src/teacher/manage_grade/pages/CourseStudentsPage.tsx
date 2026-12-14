import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, GraduationCap } from "lucide-react";

import {
    getCourseStudentsGrades,
    type GradeStudent
} from "../services/grades.service";

import "./CourseStudentsPage.css";

function CourseStudentsPage() {
    const { courseId } = useParams<{ courseId: string }>();

    const [students, setStudents] = useState<GradeStudent[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadStudents = async () => {
            if (!courseId) return;

            try {
                setLoading(true);
                setError("");

                const data = await getCourseStudentsGrades(
                    Number(courseId)
                );

                setStudents(data.students);
            } catch {
                setError("Failed to load course students.");
            } finally {
                setLoading(false);
            }
        };

        void loadStudents();
    }, [courseId]);

    return (
        <div className="course-students-page">
            <div className="course-students-header">
                <div>
                    <h1>
                        <GraduationCap size={28} />
                        Course Students
                    </h1>
                    <p>View students and their grades for this course.</p>
                </div>

                <Link to="/teacher/grades" className="back-button">
                    <ArrowLeft size={18} />
                    Back
                </Link>
            </div>

            {loading && <p>Loading students...</p>}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && (
                <div className="course-students-table-wrapper">
                    <table className="course-students-table">
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Email</th>
                                <th>Total Marks</th>
                                <th>Marks Obtained</th>
                                <th>Grade</th>
                                <th>Feedback</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.length === 0 ? (
                                <tr>
                                    <td colSpan={6}>
                                        No students found.
                                    </td>
                                </tr>
                            ) : (
                                students.map((student) => (
                                    <tr key={student.student_id}>
                                        <td>{student.student_id}</td>
                                        <td>{student.student_email}</td>
                                        <td>{student.total_marks}</td>
                                        <td>
                                            {student.marks_obtained ?? "-"}
                                        </td>
                                        <td>
                                            {student.grade_letter ?? "-"}
                                        </td>
                                        <td>{student.feedback ?? "-"}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default CourseStudentsPage;