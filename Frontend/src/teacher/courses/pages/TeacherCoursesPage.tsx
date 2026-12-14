
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
    BookOpen,
    Plus,
    Search,
    Users,
    BookCheck,
    FileEdit,
    Eye,
    Pencil,
    GraduationCap,
    ArrowLeft,
    RefreshCw,
    Filter,
    Library,
    X
} from "lucide-react";

import api from "../../../services/api";

import "./TeacherCoursesPage.css";

interface TeacherCourse {
    course_id: number;
    title?: string;
    course_title?: string;
    code?: string;
    course_code?: string;
    category?: string;
    credits?: number;
    status?: string;
    description?: string;
    enrolled_students?: number;

    // ADMIN APPROVAL INFORMATION
    approval_status?: "not_required" | "pending" | "approved" | "rejected";
    approval_feedback?: string | null;
}

function TeacherCoursesPage() {
    const [courses, setCourses] = useState<TeacherCourse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const loadCourses = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get<{
                success: boolean;
                data: TeacherCourse[];
            }>("/teacher/courses");

            setCourses(response.data.data);
        } catch (err) {
            console.error("Loading courses failed:", err);
            setError("Unable to load your courses. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadCourses();
    }, []);

    // COUNT PUBLISHED COURSES
    const publishedCount = courses.filter(
        course =>
            course.status?.toLowerCase() === "published" &&
            course.approval_status !== "rejected" &&
            course.approval_status !== "pending"
    ).length;

    // COUNT DRAFT COURSES
    const draftCount = courses.filter(
        course =>
            course.status?.toLowerCase() === "draft" &&
            course.approval_status !== "rejected" &&
            course.approval_status !== "pending"
    ).length;

    // COUNT COURSES WAITING FOR ADMIN APPROVAL
    const pendingCount = courses.filter(
        course => course.approval_status === "pending"
    ).length;

    // COUNT REJECTED COURSES
    const rejectedCount = courses.filter(
        course => course.approval_status === "rejected"
    ).length;

    // SEARCH AND FILTER COURSES
    const filteredCourses = useMemo(() => {
        return courses.filter(course => {
            const title = course.title || course.course_title || "";
            const code = course.code || course.course_code || "";

            const matchesSearch =
                title.toLowerCase().includes(search.toLowerCase()) ||
                code.toLowerCase().includes(search.toLowerCase());

            // FILTER BY APPROVAL AND COURSE STATUS
            const matchesStatus =
                statusFilter === "all" ||

                (statusFilter === "published" &&
                    course.approval_status !== "pending" &&
                    course.approval_status !== "rejected" &&
                    course.status?.toLowerCase() === "published") ||

                (statusFilter === "pending" &&
                    course.approval_status === "pending") ||

                (statusFilter === "rejected" &&
                    course.approval_status === "rejected") ||

                (statusFilter === "draft" &&
                    course.status?.toLowerCase() === "draft" &&
                    course.approval_status !== "rejected" &&
                    course.approval_status !== "pending") ||

                (statusFilter === "closed" &&
                    course.status?.toLowerCase() === "closed");

            return matchesSearch && matchesStatus;
        });
    }, [courses, search, statusFilter]);

    // GET COURSE STATUS CSS CLASS
    const getStatusClass = (status?: string) => {
        const normalized = (status || "draft").toLowerCase();

        if (normalized === "published") return "published";
        if (normalized === "closed") return "closed";

        return "draft";
    };

    // CLEAR SEARCH AND FILTERS
    const clearFilters = () => {
        setSearch("");
        setStatusFilter("all");
    };

    // DISPLAY APPROVAL STATUS
    const getApprovalStatus = (course: TeacherCourse) => {
        if (course.approval_status === "rejected") {
            return "Rejected";
        }

        if (course.approval_status === "pending") {
            return "Waiting for Approval";
        }

        if (
            course.approval_status === "approved" &&
            course.status?.toLowerCase() === "published"
        ) {
            return "Approved - Published";
        }

        return course.status || "Draft";
    };

    // DISPLAY APPROVAL CSS CLASS
    const getApprovalStatusClass = (course: TeacherCourse) => {
        if (course.approval_status === "rejected") {
            return "rejected";
        }

        if (course.approval_status === "pending") {
            return "pending";
        }

        if (course.approval_status === "approved") {
            return "published";
        }

        return getStatusClass(course.status);
    };

    return (
        <div className="teacher-courses-page">

            {/* PAGE HEADER */}

            <section className="teacher-courses-hero">

                <div className="teacher-courses-hero-content">

                    <span className="teacher-courses-label">
                        <GraduationCap size={16} />
                        TEACHING MANAGEMENT
                    </span>

                    <h1>My Courses</h1>

                    <p>
                        Manage your courses, organize learning materials,
                        and monitor student enrollment in one place.
                    </p>

                    <div className="teacher-courses-hero-actions">

                        <Link
                            to="/teacher/courses/create"
                            className="teacher-create-course-btn"
                        >
                            <Plus size={19} />
                            Create New Course
                        </Link>

                        {/* BACK TO TEACHER DASHBOARD */}

                        <Link
                            to="/teacher/dashboard"
                            className="back-dashboard-btn"
                        >
                            <ArrowLeft size={18} />
                            Back to Dashboard
                        </Link>

                    </div>

                </div>

                <div className="teacher-courses-hero-decoration">
                    <Library size={100} strokeWidth={1.2} />
                </div>

            </section>

            {/* STATISTICS */}

            <section className="teacher-course-overview">

                {/* TOTAL COURSES */}

                <div className="teacher-course-overview-card total">
                    <div className="course-overview-top">
                        <div>
                            <span>Total Courses</span>
                            <h2>{courses.length}</h2>
                            <p>All your courses</p>
                        </div>

                        <div className="teacher-course-overview-icon blue">
                            <BookOpen size={25} />
                        </div>
                    </div>

                    <div className="course-overview-bottom">
                        <span>Course collection</span>
                        <BookOpen size={16} />
                    </div>
                </div>

                {/* PUBLISHED COURSES */}

                <div className="teacher-course-overview-card published">
                    <div className="course-overview-top">
                        <div>
                            <span>Published Courses</span>
                            <h2>{publishedCount}</h2>
                            <p>Available to students</p>
                        </div>

                        <div className="teacher-course-overview-icon green">
                            <BookCheck size={25} />
                        </div>
                    </div>

                    <div className="course-overview-bottom">
                        <span>Live courses</span>
                        <BookCheck size={16} />
                    </div>
                </div>

                {/* DRAFT COURSES */}

                <div className="teacher-course-overview-card draft">
                    <div className="course-overview-top">
                        <div>
                            <span>Draft Courses</span>
                            <h2>{draftCount}</h2>
                            <p>Work in progress</p>
                        </div>

                        <div className="teacher-course-overview-icon orange">
                            <FileEdit size={25} />
                        </div>
                    </div>

                    <div className="course-overview-bottom">
                        <span>Unpublished courses</span>
                        <FileEdit size={16} />
                    </div>
                </div>

                {/* PENDING APPROVAL COURSES */}

                <div className="teacher-course-overview-card pending">
                    <div className="course-overview-top">
                        <div>
                            <span>Waiting for Approval</span>
                            <h2>{pendingCount}</h2>
                            <p>Awaiting admin review</p>
                        </div>

                        <div className="teacher-course-overview-icon orange">
                            <RefreshCw size={25} />
                        </div>
                    </div>

                    <div className="course-overview-bottom">
                        <span>Pending review</span>
                        <RefreshCw size={16} />
                    </div>
                </div>

                {/* REJECTED COURSES */}

                <div className="teacher-course-overview-card rejected">
                    <div className="course-overview-top">
                        <div>
                            <span>Rejected Courses</span>
                            <h2>{rejectedCount}</h2>
                            <p>Admin feedback available</p>
                        </div>

                        <div className="teacher-course-overview-icon">
                            <X size={25} />
                        </div>
                    </div>

                    <div className="course-overview-bottom">
                        <span>Requires attention</span>
                        <X size={16} />
                    </div>
                </div>

            </section>

            {/* COURSE LIST */}

            <section className="teacher-course-list-section">

                <div className="teacher-course-list-heading">
                    <div>
                        <span className="teacher-course-section-label">
                            COURSE MANAGEMENT
                        </span>

                        <h2>All Courses</h2>

                        <p>
                            View, search, and manage your teaching courses.
                        </p>
                    </div>

                    <div className="teacher-course-count">
                        <BookOpen size={17} />
                        {filteredCourses.length} Results
                    </div>
                </div>

                {/* SEARCH AND FILTER */}

                <div className="teacher-course-toolbar">

                    <div className="teacher-course-search">
                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Search by course title or code..."
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                title="Clear search"
                                className="teacher-course-clear-search"
                            >
                                <X size={17} />
                            </button>
                        )}
                    </div>

                    {/* APPROVAL STATUS FILTER */}

                    <div className="teacher-course-filter">
                        <Filter size={18} />

                        <select
                            value={statusFilter}
                            onChange={event =>
                                setStatusFilter(event.target.value)
                            }
                            aria-label="Filter courses by status"
                        >
                            <option value="all">All Courses</option>
                            <option value="pending">Waiting for Approval</option>
                            <option value="published">Published</option>
                            <option value="rejected">Rejected</option>
                            <option value="draft">Draft</option>
                            <option value="closed">Closed</option>
                        </select>
                    </div>

                    <button
                        type="button"
                        className="teacher-course-refresh"
                        onClick={() => void loadCourses()}
                        disabled={loading}
                        title="Refresh courses"
                    >
                        <RefreshCw
                            size={18}
                            className={loading ? "refresh-spinning" : ""}
                        />
                        Refresh
                    </button>

                </div>

                {/* LOADING */}

                {loading && (
                    <div className="teacher-course-message">
                        <RefreshCw size={27} className="refresh-spinning" />
                        <h3>Loading your courses</h3>
                        <p>Please wait while we get your course information.</p>
                    </div>
                )}

                {/* ERROR */}

                {!loading && error && (
                    <div className="teacher-course-error">
                        <h3>Something went wrong</h3>
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => void loadCourses()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* EMPTY */}

                {!loading && !error && filteredCourses.length === 0 && (
                    <div className="teacher-course-empty">
                        <div className="teacher-course-empty-icon">
                            <BookOpen size={35} />
                        </div>

                        <h3>
                            {courses.length === 0
                                ? "No Courses Yet"
                                : "No Matching Courses"}
                        </h3>

                        <p>
                            {courses.length === 0
                                ? "Start building your teaching program by creating your first course."
                                : "Try another search term or change your status filter."}
                        </p>

                        <Link
                            to="/teacher/dashboard"
                            className="back-dashboard-btn"
                        >
                            <ArrowLeft size={18} />
                            Back to Dashboard
                        </Link>

                        {courses.length === 0 ? (
                            <Link
                                to="/teacher/courses/create"
                                className="teacher-empty-create-btn"
                            >
                                <Plus size={18} />
                                Create Your First Course
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="teacher-empty-create-btn"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                )}

                {/* COURSE TABLE */}

                {!loading && !error && filteredCourses.length > 0 && (
                    <div className="teacher-course-table-wrapper">

                        <table className="teacher-course-table">

                            <thead>
                                <tr>
                                    <th>COURSE INFORMATION</th>
                                    <th>CATEGORY</th>
                                    <th>CREDITS</th>
                                    <th>STUDENTS</th>
                                    <th>STATUS</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCourses.map(course => (
                                    <tr key={course.course_id}>

                                        <td>
                                            <div className="teacher-course-name">

                                                <div className="teacher-course-small-icon">
                                                    <BookOpen size={21} />
                                                </div>

                                                <div>
                                                    <strong>
                                                        {course.title ||
                                                            course.course_title ||
                                                            "Untitled Course"}
                                                    </strong>

                                                    <span>
                                                        {course.code ||
                                                            course.course_code ||
                                                            "No course code"}
                                                    </span>
                                                </div>

                                            </div>
                                        </td>

                                        <td>
                                            <span className="teacher-course-category">
                                                {course.category || "General"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="teacher-course-credit">
                                                {course.credits ?? 0}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="teacher-course-students">
                                                <Users size={17} />
                                                {course.enrolled_students ?? 0}
                                            </span>
                                        </td>

                                        {/* APPROVAL STATUS AND ADMIN FEEDBACK */}

                                        <td>
                                            <span
                                                className={`teacher-course-status ${getApprovalStatusClass(course)}`}
                                            >
                                                <span className="status-dot" />
                                                {getApprovalStatus(course)}
                                            </span>

                                            {/* SHOW REJECTION FEEDBACK */}

                                            {course.approval_status === "rejected" &&
                                                course.approval_feedback && (
                                                    <div className="teacher-course-rejection-feedback">
                                                        <strong>Admin feedback:</strong>
                                                        <p>
                                                            {course.approval_feedback}
                                                        </p>
                                                    </div>
                                                )}
                                        </td>

                                        <td>
                                            <div className="teacher-course-actions">

                                                <Link
                                                    to={`/teacher/courses/${course.course_id}`}
                                                    title="View course"
                                                    className="course-action-view"
                                                >
                                                    <Eye size={18} />
                                                </Link>

                                                <Link
                                                    to={`/teacher/courses/${course.course_id}/edit`}
                                                    title="Edit course"
                                                    className="course-action-edit"
                                                >
                                                    <Pencil size={18} />
                                                </Link>

                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                )}

            </section>

        </div>
    );
}

export default TeacherCoursesPage;
