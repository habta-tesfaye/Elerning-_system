
import {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import StudentLayout from "../../components/StudentLayout";
import ExamCard from "../components/ExamCard";

import {
    getStudentExams,
    type StudentExam
} from "../services/exams.service";

import {
    getMyCourses,
    type Course
} from "../../enrollment/services/enrollment.service";

import "./StudentExamsPage.css";

function StudentExamsPage() {
    const [exams, setExams] = useState<StudentExam[]>([]);
    const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);

    const [search, setSearch] = useState("");
    const [selectedCourse, setSelectedCourse] = useState("all");
    const [selectedType, setSelectedType] = useState("all");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load exams and enrolled courses from the backend.
    const loadExams = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [examData, courseData] = await Promise.all([
                getStudentExams(),
                getMyCourses()
            ]);

            const validExams: StudentExam[] = Array.isArray(examData)
                ? examData.filter(
                    (exam) =>
                        Number.isInteger(Number(exam.exam_id)) &&
                        Number(exam.exam_id) > 0 &&
                        exam.status === "published"
                )
                : [];

            setExams(validExams);
            setEnrolledCourses(
                Array.isArray(courseData) ? courseData : []
            );

        } catch (err: unknown) {
            console.error("Student exams loading error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load exams. Please check your connection and try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // Load when the page opens.
    useEffect(() => {
        void loadExams();
    }, [loadExams]);

    // Build course options from all enrolled courses.
    const courses = useMemo(() => {
        return enrolledCourses.map((course) => ({
            id: course.course_id,
            name: course.course_code
                ? `${course.course_code} - ${course.course_title || "Course"}`
                : course.course_title || `Course ${course.course_id}`
        }));
    }, [enrolledCourses]);

    // Count exams for every enrolled course.
    const courseExamCounts = useMemo(() => {
        const counts = new Map<number, number>();

        enrolledCourses.forEach((course) => {
            counts.set(course.course_id, 0);
        });

        exams.forEach((exam) => {
            counts.set(
                exam.course_id,
                (counts.get(exam.course_id) || 0) + 1
            );
        });

        return counts;
    }, [enrolledCourses, exams]);

    // Search and filter exams.
    const filteredExams = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return exams.filter((exam) => {
            const searchableText = [
                exam.exam_title,
                exam.description,
                exam.course_code,
                exam.course_title
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !keyword || searchableText.includes(keyword);

            const matchesCourse =
                selectedCourse === "all" ||
                String(exam.course_id) === selectedCourse;

            const examType = (
                exam.exam_type || "online"
            ).toLowerCase();

            const matchesType =
                selectedType === "all" ||
                examType === selectedType;

            return (
                matchesSearch &&
                matchesCourse &&
                matchesType
            );
        });
    }, [exams, search, selectedCourse, selectedType]);

    // Clear filters.
    const clearFilters = () => {
        setSearch("");
        setSelectedCourse("all");
        setSelectedType("all");
    };

    // Examination statistics.
    const publishedCount = exams.filter(
        (exam) => exam.status === "published"
    ).length;

    const pdfCount = exams.filter(
        (exam) => exam.exam_type === "pdf"
    ).length;

    const onlineCount = exams.filter(
        (exam) => exam.exam_type === "online"
    ).length;

    return (
        <StudentLayout>
            <main className="student-exams-page">

                {/* Welcome section */}
                <section className="student-exams-welcome">
                    <div>
                        <span className="student-exams-eyebrow">
                            STUDENT EXAMINATION CENTER
                        </span>

                        <h1>My Examinations</h1>

                        <p>
                            Access your course examinations, review exam
                            information, and prepare for your assessments.
                        </p>

                        <button
                            type="button"
                            className="student-exams-refresh"
                            onClick={() => void loadExams()}
                            disabled={loading}
                        >
                            <span>↻</span>
                            {loading ? "Loading..." : "Refresh Exams"}
                        </button>
                    </div>

                    <div className="student-exams-welcome-icon">
                        <span>📝</span>
                        <strong>Examination Center</strong>
                        <small>Your academic assessments</small>
                    </div>
                </section>

                {/* Error message */}
                {error && (
                    <div
                        className="student-exams-error"
                        role="alert"
                    >
                        <div>
                            <strong>Exam loading failed</strong>
                            <p>{error}</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => void loadExams()}
                            disabled={loading}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <section className="student-exams-statistics">

                    <article className="student-exams-stat-card">
                        <div className="student-exams-stat-icon blue">
                            <span>▤</span>
                        </div>

                        <div>
                            <span>Total Exams</span>
                            <strong>
                                {loading ? "—" : exams.length}
                            </strong>
                        </div>
                    </article>

                    <article className="student-exams-stat-card">
                        <div className="student-exams-stat-icon green">
                            <span>✓</span>
                        </div>

                        <div>
                            <span>Published Exams</span>
                            <strong>
                                {loading ? "—" : publishedCount}
                            </strong>
                        </div>
                    </article>

                    <article className="student-exams-stat-card">
                        <div className="student-exams-stat-icon purple">
                            <span>💻</span>
                        </div>

                        <div>
                            <span>Online Exams</span>
                            <strong>
                                {loading ? "—" : onlineCount}
                            </strong>
                        </div>
                    </article>

                    <article className="student-exams-stat-card">
                        <div className="student-exams-stat-icon red">
                            <span>📄</span>
                        </div>

                        <div>
                            <span>PDF Exams</span>
                            <strong>
                                {loading ? "—" : pdfCount}
                            </strong>
                        </div>
                    </article>

                </section>

                {/* Enrolled courses */}
                <section className="student-exams-courses">
                    <div className="student-exams-list-heading">
                        <div>
                            <h2>My Enrolled Courses</h2>

                            <p>
                                Your courses and their available examinations.
                            </p>
                        </div>

                        <span className="student-exams-count">
                            {loading ? "—" : enrolledCourses.length} courses
                        </span>
                    </div>

                    {!loading && enrolledCourses.length === 0 ? (
                        <div className="student-exams-empty">
                            <h3>No enrolled courses</h3>
                            <p>
                                Enroll in a course to access its examinations.
                            </p>
                        </div>
                    ) : (
                        <div className="student-exams-courses-grid">
                            {enrolledCourses.map((course) => (
                                <article
                                    key={course.course_id}
                                    className="student-exams-course-card"
                                >
                                    <h3>
                                        {course.course_code
                                            ? `${course.course_code} - ${course.course_title}`
                                            : course.course_title}
                                    </h3>

                                    <p>
                                        {courseExamCounts.get(course.course_id) || 0}
                                        {" "}
                                        {courseExamCounts.get(course.course_id) === 1
                                            ? "Published exam"
                                            : "Published exams"}
                                    </p>

                                    {(courseExamCounts.get(course.course_id) || 0) === 0 && (
                                        <span>
                                            No published exams available yet.
                                        </span>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* Search and filters */}
                <section className="student-exams-filter-panel">

                    <div className="student-exams-filter-heading">
                        <div>
                            <h2>Find Your Examination</h2>

                            <p>
                                Search and filter examinations from your courses.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="student-exams-clear"
                        >
                            Clear Filters
                        </button>
                    </div>

                    <div className="student-exams-filter-controls">

                        <div className="student-exams-search">
                            <label htmlFor="exam-search">
                                Search Exams
                            </label>

                            <input
                                id="exam-search"
                                type="search"
                                placeholder="Search exam title or course..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>

                        <div className="student-exams-select">
                            <label htmlFor="exam-course">
                                Select Course
                            </label>

                            <select
                                id="exam-course"
                                value={selectedCourse}
                                onChange={(event) =>
                                    setSelectedCourse(event.target.value)
                                }
                            >
                                <option value="all">
                                    All Courses
                                </option>

                                {courses.map((course) => (
                                    <option
                                        key={course.id}
                                        value={String(course.id)}
                                    >
                                        {course.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="student-exams-select">
                            <label htmlFor="exam-type">
                                Examination Format
                            </label>

                            <select
                                id="exam-type"
                                value={selectedType}
                                onChange={(event) =>
                                    setSelectedType(event.target.value)
                                }
                            >
                                <option value="all">
                                    All Formats
                                </option>

                                <option value="online">
                                    Online Exam
                                </option>

                                <option value="pdf">
                                    PDF Exam
                                </option>
                            </select>
                        </div>

                    </div>
                </section>

                {/* Exam list */}
                <section className="student-exams-list-section">

                    <div className="student-exams-list-heading">
                        <div>
                            <h2>Available Examinations</h2>

                            <p>
                                Examinations provided by your course teachers.
                            </p>
                        </div>

                        {!loading && (
                            <span className="student-exams-count">
                                {filteredExams.length} exams
                            </span>
                        )}
                    </div>

                    {loading ? (
                        <div className="student-exams-loading">
                            <div className="student-exams-spinner" />
                            <p>Loading examinations...</p>
                        </div>
                    ) : error ? (
                        <div className="student-exams-empty">
                            <h3>Unable to display examinations</h3>
                            <p>{error}</p>
                        </div>
                    ) : filteredExams.length === 0 ? (
                        <div className="student-exams-empty">
                            <div className="student-exams-empty-icon">
                                📝
                            </div>

                            <h3>
                                {exams.length === 0
                                    ? "No examinations available"
                                    : "No matching examinations"}
                            </h3>

                            <p>
                                {exams.length === 0
                                    ? "Published examinations from your enrolled courses will appear here."
                                    : "Try changing your search or filters."}
                            </p>

                            {(search ||
                                selectedCourse !== "all" ||
                                selectedType !== "all") && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                >
                                    Reset Filters
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="student-exams-grid">
                            {filteredExams.map((exam) => (
                                <ExamCard
                                    key={exam.exam_id}
                                    exam={exam}
                                />
                            ))}
                        </div>
                    )}

                </section>

            </main>
        </StudentLayout>
    );
}

export default StudentExamsPage;
