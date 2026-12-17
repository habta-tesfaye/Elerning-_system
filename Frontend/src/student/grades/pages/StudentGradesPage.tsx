
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    getStudentGrades,
    type StudentGrade
} from "../services/grades.service";

import GradeSummary from "../components/GradeSummary";
import GradeCard from "../components/GradeCard";
import GradeTable from "../components/GradesTable";

import "./StudentGradesPage.css";

// Calculate letter grade automatically from marks
function calculateGradeLetter(
    obtainedMarks: number | string,
    totalMarks: number | string
): string {
    const obtained = Number(obtainedMarks);
    const total = Number(totalMarks);

    if (
        !Number.isFinite(obtained) ||
        !Number.isFinite(total) ||
        total <= 0 ||
        obtained < 0 ||
        obtained > total
    ) {
        return "Not assigned";
    }

    const percentage = (obtained / total) * 100;

    if (percentage >= 90) return "A";
    if (percentage >= 80) return "B";
    if (percentage >= 70) return "C";
    if (percentage >= 60) return "D";

    return "F";
}

function StudentGradesPage() {
    const [grades, setGrades] = useState<StudentGrade[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Load grades from the authenticated student API
    const loadGrades = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError(null);

            const response = await getStudentGrades();

            // Validate API response
            const validGrades = response.filter((grade) =>
                Number.isInteger(Number(grade.grade_id)) &&
                Number(grade.grade_id) > 0 &&
                Number.isFinite(Number(grade.marks_obtained)) &&
                Number.isFinite(Number(grade.total_marks)) &&
                Number(grade.total_marks) > 0
            );

            // Calculate letter grade if the backend has not returned one
            const gradesWithLetters: StudentGrade[] = validGrades.map(
                (grade) => ({
                    ...grade,
                    grade_letter:
                        grade.grade_letter ||
                        calculateGradeLetter(
                            grade.marks_obtained,
                            grade.total_marks
                        )
                })
            );

            setGrades(gradesWithLetters);

        } catch (err: unknown) {
            console.error("Load student grades error:", err);

            const message =
                err instanceof Error
                    ? err.message
                    : "Unable to load your grades.";

            setError(message);

        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // Load grades when the page opens
    useEffect(() => {
        void loadGrades();
    }, [loadGrades]);

    // Search grades by course title or course code
    const filteredGrades = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        if (!search) {
            return grades;
        }

        return grades.filter((grade) =>
            grade.course_title.toLowerCase().includes(search) ||
            grade.course_code.toLowerCase().includes(search)
        );
    }, [grades, searchTerm]);

    // Calculate overall average using actual marks
    const average = useMemo(() => {
        const totalMarks = grades.reduce(
            (sum, grade) => sum + Number(grade.total_marks),
            0
        );

        const obtainedMarks = grades.reduce(
            (sum, grade) => sum + Number(grade.marks_obtained),
            0
        );

        return totalMarks > 0
            ? Math.round((obtainedMarks / totalMarks) * 100)
            : 0;
    }, [grades]);

    return (
        <div className="student-grades-page">

            {/* Page Header */}
            <div className="student-grades-header">
                <div>
                    <span className="student-grades-subtitle">
                        ACADEMIC PERFORMANCE
                    </span>

                    <h1>My Grades</h1>

                    <p>
                        View your course results, marks, teacher feedback,
                        and academic performance.
                    </p>
                </div>

                <button
                    type="button"
                    className="student-grades-refresh"
                    onClick={() => void loadGrades(true)}
                    disabled={loading || refreshing}
                >
                    {refreshing ? "Refreshing..." : "↻ Refresh Grades"}
                </button>
            </div>

            {/* Loading */}
            {loading && (
                <div className="student-grades-loading">
                    <div className="student-grades-spinner" />
                    <p>Loading your academic results...</p>
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="student-grades-error">
                    <h3>Unable to Load Grades</h3>

                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={() => void loadGrades()}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Successful response */}
            {!loading && !error && (
                <>
                    {/* Summary */}
                    <section className="student-grades-summary">
                        <div className="student-grades-section-heading">
                            <div>
                                <h2>Performance Overview</h2>
                                <p>
                                    Your results based on published grades.
                                </p>
                            </div>
                        </div>

                        <GradeSummary grades={grades} />
                    </section>

                    {/* Average information */}
                    <div className="student-grades-average">
                        <div>
                            <span>Overall Average</span>
                            <strong>{average}%</strong>
                        </div>

                        <p>
                            Calculated from your total marks obtained
                            divided by your total possible marks.
                        </p>
                    </div>

                    {/* Search */}
                    <section className="student-grades-results">
                        <div className="student-grades-section-heading">
                            <div>
                                <h2>Course Results</h2>
                                <p>
                                    Search and review your published course grades.
                                </p>
                            </div>

                            <span className="student-grades-count">
                                {filteredGrades.length} results
                            </span>
                        </div>

                        <div className="student-grades-search">
                            <input
                                type="search"
                                placeholder="Search by course name or code..."
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                aria-label="Search grades"
                            />
                        </div>

                        {filteredGrades.length === 0 ? (
                            <div className="student-grades-empty">
                                <h3>
                                    {grades.length === 0
                                        ? "No Grades Published Yet"
                                        : "No Matching Grades"}
                                </h3>

                                <p>
                                    {grades.length === 0
                                        ? "Your course grades will appear here after your teacher publishes them."
                                        : "Try searching with a different course name or code."}
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Grade Cards */}
                                <div className="student-grades-card-grid">
                                    {filteredGrades.map((grade) => (
                                        <GradeCard
                                            key={grade.grade_id}
                                            grade={grade}
                                        />
                                    ))}
                                </div>

                                {/* Grade Table */}
                                <GradeTable grades={filteredGrades} />
                            </>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

export default StudentGradesPage;
