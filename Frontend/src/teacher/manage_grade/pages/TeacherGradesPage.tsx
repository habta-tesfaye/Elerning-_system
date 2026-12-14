
import { useEffect, useState } from "react";
import { GraduationCap, Plus, RefreshCw } from "lucide-react";

import GradeTable, {
    type Grade
} from "../components/GradeTable";

import GradeForm from "../components/GradeForm";

import {
    getCourseStudentsGrades,
    type GradeStudent
} from "../services/grades.service";

import "./TeacherGradesPage.css";

function TeacherGradesPage() {
    const [courseId, setCourseId] = useState("2");
    const [students, setStudents] = useState<GradeStudent[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);

    const loadGrades = async () => {
        if (!courseId || Number(courseId) <= 0) {
            setError("Please enter a valid course ID.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const result = await getCourseStudentsGrades(
                Number(courseId)
            );

            setStudents(result.students || []);
        } catch (error) {
            console.error("Failed to load grades:", error);
            setError("Failed to load students and grades.");
            setStudents([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadGrades();
    }, []);

    const tableGrades: Grade[] = students.map((student) => ({
        grade_id: student.grade_id ?? 0,
        student_id: student.student_id,
        course_id: Number(courseId),
        student_email: student.student_email,
        course_title: `Course ${courseId}`,
        course_code: "-",
        total_marks: student.total_marks,
        marks_obtained: student.marks_obtained ?? 0,
        grade_letter: student.grade_letter || "",
        feedback: student.feedback ?? ""
    }));

    const handleEdit = (grade: Grade) => {
        setSelectedGrade(grade);
        setShowForm(true);
    };

    const handleAdd = () => {
        setSelectedGrade(null);
        setShowForm(true);
    };

    const handleCancel = () => {
        setShowForm(false);
        setSelectedGrade(null);
    };

    const handleSubmit = (grade: Grade) => {
        console.log("Grade submitted:", grade);

        // API integration will be added next.
        setShowForm(false);
        setSelectedGrade(null);
    };

    return (
        <div className="teacher-grades-page">

            <div className="teacher-grades-header">
                <div>
                    <h1>Manage Grades</h1>
                    <p>
                        View student grades and manage their academic performance.
                    </p>
                </div>

                <GraduationCap size={36} />
            </div>

            <div className="grades-course-selector">
                <label htmlFor="courseId">Course ID</label>

                <input
                    id="courseId"
                    type="number"
                    min="1"
                    value={courseId}
                    onChange={(event) => setCourseId(event.target.value)}
                />

                <button
                    type="button"
                    onClick={() => void loadGrades()}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    {loading ? "Loading..." : "Load Grades"}
                </button>
            </div>

            {error && (
                <p className="grades-error">{error}</p>
            )}

            <div className="grades-summary">
                <div className="grades-summary-card">
                    <GraduationCap size={25} />
                    <div>
                        <h3>{students.length}</h3>
                        <p>Total Students</p>
                    </div>
                </div>
            </div>

            {showForm ? (
                <GradeForm
                    grade={selectedGrade}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                />
            ) : (
                <>
                    <div className="grades-table-header">
                        <h2>Student Grades</h2>

                        <button
                            type="button"
                            className="create-grade-button"
                            onClick={handleAdd}
                        >
                            <Plus size={18} />
                            Add Grade
                        </button>
                    </div>

                    {loading ? (
                        <p>Loading student grades...</p>
                    ) : students.length === 0 ? (
                        <p className="grades-empty">
                            No students found for this course.
                        </p>
                    ) : (
                        <GradeTable
                            grades={tableGrades}
                            onEdit={handleEdit}
                        />
                    )}
                </>
            )}

        </div>
    );
}

export default TeacherGradesPage;
