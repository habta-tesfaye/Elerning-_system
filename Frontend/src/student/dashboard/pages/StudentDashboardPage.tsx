
import {
    useCallback,
    useEffect,
    useState
} from "react";

import StudentLayout from "../../components/StudentLayout";

import DashboardStats from "../components/DashboardStats";
import CourseProgress from "../components/CourseProgress";

import {
    getStudentDashboard,
    type StudentDashboardData
} from "../services/dashboard.service";

import "./StudentDashboardPage.css";

// Validate statistics received from the backend.
function validateDashboardData(
    data: StudentDashboardData
): boolean {

    const requiredFields: (keyof StudentDashboardData)[] = [
        "totalCourses",
        "completedCourses",
        "totalLessons",
        "pendingAssignments",
        "submittedAssignments",
        "availableExams",
        "totalExamAttempts",
        "gradedCourses"
    ];

    for (const field of requiredFields) {

        const value = data[field];

        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            !Number.isInteger(value) ||
            value < 0
        ) {
            return false;
        }
    }

    // Completed courses cannot exceed enrolled courses.
    if (data.completedCourses > data.totalCourses) {
        return false;
    }

    // Graded courses cannot exceed enrolled courses.
    if (data.gradedCourses > data.totalCourses) {
        return false;
    }

    return true;
}

function StudentDashboardPage() {

    const [stats, setStats] = useState<StudentDashboardData | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    // Fetch actual student dashboard information.
    const loadDashboard = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const data = await getStudentDashboard();

            // Check the backend response.
            if (
                !data ||
                typeof data !== "object" ||
                !validateDashboardData(data)
            ) {

                throw new Error(
                    "The dashboard received incomplete or invalid information from the server."
                );
            }

            setStats(data);

        } catch (err: unknown) {

            console.error(
                "Student dashboard loading error:",
                err
            );

            setStats(null);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load your dashboard. Please try again."
            );

        } finally {

            setLoading(false);

        }

    }, []);

    // Load dashboard when the page opens.
    useEffect(() => {

        void loadDashboard();

    }, [loadDashboard]);

    return (

        <StudentLayout>

            <main className="student-dashboard">

                {/* Dashboard Header */}
                <section className="dashboard-header">

                    <div className="dashboard-header-content">

                        <span className="dashboard-eyebrow">
                            STUDENT LEARNING PORTAL
                        </span>

                        <h1>Student Dashboard</h1>

                        <p>
                            Welcome to your learning dashboard.
                            Monitor your courses, lessons, assignments,
                            examinations, and academic progress.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="dashboard-refresh-button"
                        onClick={() => void loadDashboard()}
                        disabled={loading}
                    >

                        {loading
                            ? "Loading..."
                            : "↻ Refresh Dashboard"}

                    </button>

                </section>

                {/* Loading State */}
                {loading && (

                    <div
                        className="dashboard-message"
                        role="status"
                    >

                        <div className="dashboard-spinner" />

                        <p>
                            Loading your academic information...
                        </p>

                    </div>

                )}

                {/* Error State */}
                {!loading && error && (

                    <div
                        className="dashboard-error"
                        role="alert"
                    >

                        <h3>Unable to load dashboard</h3>

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => void loadDashboard()}
                        >
                            Try Again
                        </button>

                    </div>

                )}

                {/* Dashboard Data */}
                {!loading && !error && stats && (

                    <>

                        {/* Learning Statistics */}
                        <section className="dashboard-section">

                            <div className="dashboard-section-heading">

                                <h2>Learning Statistics</h2>

                                <p>
                                    Your academic activity based on
                                    your current backend records.
                                </p>

                            </div>

                            <DashboardStats stats={stats} />

                        </section>

                        {/* Learning Progress */}
                        <section className="dashboard-overview">

                            <div className="dashboard-section-heading">

                                <h2>Learning Overview</h2>

                                <p>
                                    Track your course enrollment and
                                    academic completion progress.
                                </p>

                            </div>

                            <CourseProgress
                                totalCourses={stats.totalCourses}
                                completedCourses={stats.completedCourses}
                            />

                        </section>

                        {/* Academic Summary */}
                        <section className="dashboard-summary">

                            <div className="dashboard-section-heading">

                                <h2>Academic Summary</h2>

                                <p>
                                    Details of your current academic activities.
                                </p>

                            </div>

                            <div className="dashboard-summary-grid">

                                <div className="summary-item">

                                    <span>Total Lessons</span>

                                    <strong>
                                        {stats.totalLessons}
                                    </strong>

                                </div>

                                <div className="summary-item">

                                    <span>Pending Assignments</span>

                                    <strong>
                                        {stats.pendingAssignments}
                                    </strong>

                                </div>

                                <div className="summary-item">

                                    <span>Submitted Assignments</span>

                                    <strong>
                                        {stats.submittedAssignments}
                                    </strong>

                                </div>

                                <div className="summary-item">

                                    <span>Available Exams</span>

                                    <strong>
                                        {stats.availableExams}
                                    </strong>

                                </div>

                                <div className="summary-item">

                                    <span>Exam Attempts</span>

                                    <strong>
                                        {stats.totalExamAttempts}
                                    </strong>

                                </div>

                                <div className="summary-item">

                                    <span>Graded Courses</span>

                                    <strong>
                                        {stats.gradedCourses}
                                    </strong>

                                </div>

                            </div>

                        </section>

                    </>

                )}

            </main>

        </StudentLayout>

    );
}

export default StudentDashboardPage;
