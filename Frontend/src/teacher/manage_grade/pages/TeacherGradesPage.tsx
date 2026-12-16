
import { useEffect, useState } from "react";
import axios from "axios";
import { GraduationCap, Plus, RefreshCw } from "lucide-react";

import GradeTable, { type Grade } from "../components/GradeTable";
import GradeForm from "../components/GradeForm";

import {
    getCourseStudentsGrades,
    saveStudentGrade,
    type GradeStudent,
} from "../services/grades.service";

import "./TeacherGradesPage.css";

function TeacherGradesPage() {
    const [courseId, setCourseId] = useState("2");
    const [students, setStudents] = useState<GradeStudent[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);

    // Load students and grades.
    const loadGrades = async (): Promise<void> => {
        try {
            setLoading(true);
            setError("");

            const result = await getCourseStudentsGrades(Number(courseId));

            setStudents(result.students);
        } catch (err) {
            console.error("Failed to load grades:", err);
            setError("Failed to load students and grades.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadGrades();
    }, [courseId]);

    // Convert student records into GradeTable data.
    const tableGrades: Grade[] = students
        .filter((student) => student.grade_id !== null)
        .map((student) => {
            const totalMarks = Number(student.total_marks);
            const obtainedMarks = Number(student.marks_obtained ?? 0);

            const percentage =
                totalMarks > 0
                    ? (obtainedMarks / totalMarks) * 100
                    : 0;

            const calculatedGrade =
                percentage >= 90 ? "A" :
                percentage >= 80 ? "B" :
                percentage >= 70 ? "C" :
                percentage >= 60 ? "D" : "F";

            const gradeLetter =
                student.grade_letter &&
                student.grade_letter !== "-"
                    ? student.grade_letter
                    : calculatedGrade;

            return {
                grade_id: student.grade_id!,
                student_id: student.student_id,
                course_id: Number(courseId),
                student_email: student.student_email,
                course_title: `Course ${courseId}`,
                course_code: `Course ${courseId}`,
                total_marks: totalMarks,
                marks_obtained: obtainedMarks,
                grade_letter: gradeLetter,
                feedback: student.feedback,
            };
        });

    const handleEdit = (grade: Grade): void => {
        setSelectedGrade(grade);
        setShowForm(true);
    };

    const handleAdd = (): void => {
        setSelectedGrade(null);
        setShowForm(true);
    };

    const handleCancel = (): void => {
        setShowForm(false);
        setSelectedGrade(null);
    };

    // Save a new grade or update an existing grade.
    const handleSubmit = async (grade: Grade): Promise<void> => {
        try {
            setSaving(true);
            setError("");

            const gradeData = {
                student_id: Number(grade.student_id),
                course_id: Number(grade.course_id),
                total_marks: Number(grade.total_marks),
                marks_obtained: Number(grade.marks_obtained),
                feedback: grade.feedback ?? "",
            };

            console.log("GRADE DATA SENT TO BACKEND:", gradeData);

            if (
                !Number.isInteger(gradeData.student_id) ||
                gradeData.student_id <= 0 ||
                !Number.isInteger(gradeData.course_id) ||
                gradeData.course_id <= 0 ||
                !Number.isFinite(gradeData.total_marks) ||
                gradeData.total_marks <= 0 ||
                !Number.isFinite(gradeData.marks_obtained) ||
                gradeData.marks_obtained < 0 ||
                gradeData.marks_obtained > gradeData.total_marks
            ) {
                setError("Please enter valid student, course, and marks information.");
                return;
            }

            await saveStudentGrade(gradeData);

            setShowForm(false);
            setSelectedGrade(null);

            await loadGrades();

            alert("Grade saved successfully!");
        } catch (err) {
            console.error("FULL GRADE SAVE ERROR:", err);

            if (axios.isAxiosError(err)) {
                console.error("BACKEND ERROR RESPONSE:", err.response?.data);

                const message =
                    err.response?.data?.message ||
                    err.response?.data?.error ||
                    err.message;

                setError(`Failed to save grade: ${message}`);
            } else {
                setError("Failed to save grade. Please try again.");
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="teacher-grades-page">
            <div className="grades-page-header">
                <div>
                    <h1>
                        <GraduationCap size={28} />
                        Manage Grades
                    </h1>
                    <p>View, create, and update student grades.</p>
                </div>

                <button
                    type="button"
                    onClick={() => void loadGrades()}
                    disabled={loading}
                >
                    <RefreshCw size={18} />
                    Refresh
                </button>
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
            </div>

            {error && (
                <div className="grades-error">
                    {error}
                </div>
            )}

            {showForm ? (
                <GradeForm
                    key={selectedGrade?.grade_id ?? "new-grade"}
                    grade={selectedGrade}
                    courseId={Number(courseId)}
                    saving={saving}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                />
            ) : (
                <>
                    <div className="grades-actions">
                        <button
                            type="button"
                            onClick={handleAdd}
                            disabled={loading}
                        >
                            <Plus size={18} />
                            Add Grade
                        </button>
                    </div>

                    {loading ? (
                        <p>Loading grades...</p>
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
