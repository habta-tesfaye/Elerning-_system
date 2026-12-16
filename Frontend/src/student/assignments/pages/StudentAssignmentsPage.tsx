
import { useCallback, useEffect, useMemo, useState } from "react";

import StudentLayout from "../../components/StudentLayout";
import AssignmentCard from "../components/AssignmentCard";

import {
    getStudentAssignments,
    type StudentAssignment
} from "../services/assignments.service";

import {
    getMyCourses,
    type Course
} from "../../enrollment/services/enrollment.service";

import "./StudentAssignmentsPage.css";

function StudentAssignmentsPage() {
    const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
    const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
    const [search, setSearch] = useState("");
    const [selectedCourse, setSelectedCourse] = useState("all");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load assignments and all enrolled courses.
    const loadAssignments = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [assignmentData, courseData] = await Promise.all([
                getStudentAssignments(),
                getMyCourses()
            ]);

            setAssignments(assignmentData);
            setEnrolledCourses(courseData);
        } catch (err: unknown) {
            console.error("Assignment loading error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load your assignments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadAssignments();
    }, [loadAssignments]);

    // Check whether an assignment has been submitted.
    const isSubmitted = (assignment: StudentAssignment) =>
        assignment.submission_id !== null &&
        assignment.submission_id !== undefined;

    // Check whether an assignment has been graded.
    const isGraded = (assignment: StudentAssignment) =>
        assignment.marks_obtained !== null &&
        assignment.marks_obtained !== undefined;

    // Calculate assignment statistics.
    const statistics = useMemo(() => {
        const total = assignments.length;
        const submitted = assignments.filter(isSubmitted).length;
        const graded = assignments.filter(isGraded).length;
        const pending = total - submitted;

        const completionRate = total > 0
            ? Math.round((submitted / total) * 100)
            : 0;

        return {
            total,
            submitted,
            pending,
            graded,
            completionRate
        };
    }, [assignments]);

    // Get all enrolled courses, including courses without assignments.
    const courses = useMemo(() => {
        return enrolledCourses.map((course) => ({
            id: course.course_id,
            name: [
                course.course_code,
                course.course_title
            ].filter(Boolean).join(" - ") ||
                `Course ${course.course_id}`
        }));
    }, [enrolledCourses]);

    // Count assignments for each enrolled course.
    const courseAssignmentCounts = useMemo(() => {
        const counts = new Map<number, number>();

        enrolledCourses.forEach((course) => {
            counts.set(course.course_id, 0);
        });

        assignments.forEach((assignment) => {
            counts.set(
                assignment.course_id,
                (counts.get(assignment.course_id) || 0) + 1
            );
        });

        return counts;
    }, [assignments, enrolledCourses]);

    // Search and filter assignments.
    const filteredAssignments = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return assignments.filter((assignment) => {
            const searchableText = [
                assignment.title,
                assignment.description,
                assignment.instructions,
                assignment.course_code,
                assignment.course_title
            ].filter(Boolean).join(" ").toLowerCase();

            const matchesSearch =
                !keyword || searchableText.includes(keyword);

            const matchesCourse =
                selectedCourse === "all" ||
                String(assignment.course_id) === selectedCourse;

            const submitted = isSubmitted(assignment);
            const graded = isGraded(assignment);

            const matchesStatus =
                selectedStatus === "all" ||
                (selectedStatus === "pending" && !submitted) ||
                (selectedStatus === "submitted" && submitted && !graded) ||
                (selectedStatus === "graded" && graded);

            return matchesSearch && matchesCourse && matchesStatus;
        });
    }, [assignments, search, selectedCourse, selectedStatus]);

    const clearFilters = () => {
        setSearch("");
        setSelectedCourse("all");
        setSelectedStatus("all");
    };

    return (
        <StudentLayout>
            <main className="student-assignments-page">

                {/* Page heading */}
                <section className="assignment-welcome">
                    <div className="assignment-welcome-content">
                        <span className="assignment-eyebrow">
                            STUDENT WORKSPACE
                        </span>

                        <h1>My Assignments</h1>

                        <p>
                            Stay organized, manage your coursework, track
                            submissions, and review your academic feedback.
                        </p>

                        <div className="assignment-welcome-actions">
                            <button
                                type="button"
                                onClick={() => void loadAssignments()}
                                disabled={loading}
                                className="assignment-refresh-button"
                            >
                                <span>↻</span>
                                {loading ? "Refreshing..." : "Refresh Data"}
                            </button>
                        </div>
                    </div>

                    <div className="assignment-welcome-decoration">
                        <div className="assignment-decoration-circle">
                            <span>✓</span>
                        </div>

                        <div className="assignment-decoration-text">
                            <strong>Learning Progress</strong>
                            <span>Track your submissions</span>
                        </div>
                    </div>
                </section>

                {/* Error message */}
                {error && (
                    <div className="assignment-error" role="alert">
                        <div>
                            <strong>Unable to load assignments</strong>
                            <p>{error}</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => void loadAssignments()}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <section className="assignment-statistics">

                    <article className="assignment-stat-card stat-total">
                        <div className="assignment-stat-icon">▤</div>

                        <div className="assignment-stat-content">
                            <span>Total Assignments</span>
                            <strong>{loading ? "—" : statistics.total}</strong>
                            <small>All assigned coursework</small>
                        </div>
                    </article>

                    <article className="assignment-stat-card stat-submitted">
                        <div className="assignment-stat-icon">✓</div>

                        <div className="assignment-stat-content">
                            <span>Submitted</span>
                            <strong>{loading ? "—" : statistics.submitted}</strong>
                            <small>Successfully submitted</small>
                        </div>
                    </article>

                    <article className="assignment-stat-card stat-pending">
                        <div className="assignment-stat-icon">◷</div>

                        <div className="assignment-stat-content">
                            <span>Pending</span>
                            <strong>{loading ? "—" : statistics.pending}</strong>
                            <small>Awaiting submission</small>
                        </div>
                    </article>

                    <article className="assignment-stat-card stat-graded">
                        <div className="assignment-stat-icon">★</div>

                        <div className="assignment-stat-content">
                            <span>Graded</span>
                            <strong>{loading ? "—" : statistics.graded}</strong>
                            <small>Reviewed by teachers</small>
                        </div>
                    </article>

                </section>

                {/* Progress */}
                <section className="assignment-progress-panel">
                    <div className="assignment-progress-heading">
                        <div>
                            <h2>Submission Progress</h2>
                            <p>
                                Your submitted assignments compared with all assignments.
                            </p>
                        </div>

                        <strong>
                            {loading ? "—" : `${statistics.completionRate}%`}
                        </strong>
                    </div>

                    <div
                        className="assignment-progress-track"
                        role="progressbar"
                        aria-label="Assignment submission progress"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={loading ? 0 : statistics.completionRate}
                    >
                        <div
                            className="assignment-progress-fill"
                            style={{
                                width: loading
                                    ? "0%"
                                    : `${statistics.completionRate}%`
                            }}
                        />
                    </div>

                    <div className="assignment-progress-footer">
                        <span>
                            {loading ? "Loading..." : `${statistics.submitted} submitted`}
                        </span>

                        <span>
                            {loading ? "Loading..." : `${statistics.pending} remaining`}
                        </span>
                    </div>
                </section>

                {/* Enrolled courses */}
                {!loading && !error && (
                    <section className="assignment-enrolled-courses">
                        <h2>My Enrolled Courses</h2>

                        <div className="assignment-enrolled-courses-grid">
                            {courses.map((course) => {
                                const total =
                                    courseAssignmentCounts.get(course.id) || 0;

                                return (
                                    <article
                                        className="assignment-enrolled-course-card"
                                        key={course.id}
                                    >
                                        <h3>{course.name}</h3>

                                        <p>
                                            {total} {total === 1
                                                ? "Assignment"
                                                : "Assignments"}
                                        </p>

                                        {total === 0 && (
                                            <span>
                                                No assignments available yet
                                            </span>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Search and filters */}
                <section className="assignment-filter-panel">

                    <div className="assignment-filter-heading">
                        <div>
                            <h2>Find Assignments</h2>
                            <p>Search and organize your coursework.</p>
                        </div>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="assignment-clear-button"
                        >
                            Clear filters
                        </button>
                    </div>

                    <div className="assignment-filter-controls">

                        <div className="assignment-search-control">
                            <label htmlFor="assignment-search">
                                Search
                            </label>

                            <div className="assignment-search-input">
                                <span>⌕</span>

                                <input
                                    id="assignment-search"
                                    type="search"
                                    placeholder="Search title, course, description..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                />
                            </div>
                        </div>

                        <div className="assignment-select-control">
                            <label htmlFor="assignment-course">
                                Course
                            </label>

                            <select
                                id="assignment-course"
                                value={selectedCourse}
                                onChange={(event) =>
                                    setSelectedCourse(event.target.value)
                                }
                            >
                                <option value="all">All courses</option>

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

                        <div className="assignment-select-control">
                            <label htmlFor="assignment-status">
                                Submission Status
                            </label>

                            <select
                                id="assignment-status"
                                value={selectedStatus}
                                onChange={(event) =>
                                    setSelectedStatus(event.target.value)
                                }
                            >
                                <option value="all">All statuses</option>
                                <option value="pending">Pending</option>
                                <option value="submitted">Submitted</option>
                                <option value="graded">Graded</option>
                            </select>
                        </div>

                    </div>
                </section>

                {/* Assignment list */}
                <section className="assignment-list-section">

                    <div className="assignment-list-heading">
                        <div>
                            <h2>My Coursework</h2>
                            <p>
                                View assignment details and manage your submissions.
                            </p>
                        </div>

                        {!loading && (
                            <span className="assignment-result-count">
                                {filteredAssignments.length} of {assignments.length}
                            </span>
                        )}
                    </div>

                    {loading ? (
                        <div className="assignment-loading">
                            <div className="assignment-loading-spinner" />
                            <p>Loading your assignments...</p>
                        </div>
                    ) : !error && filteredAssignments.length === 0 ? (
                        <div className="assignment-empty-state">
                            <div className="assignment-empty-icon">▤</div>

                            <h3>
                                {assignments.length === 0
                                    ? "No assignments available"
                                    : "No matching assignments"}
                            </h3>

                            <p>
                                {assignments.length === 0
                                    ? "Your enrolled courses are displayed above. Assignments will appear here when teachers publish them."
                                    : "Try a different search or change your filters."}
                            </p>

                            {(search ||
                                selectedCourse !== "all" ||
                                selectedStatus !== "all") && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                >
                                    Reset filters
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="assignment-cards-grid">
                            {filteredAssignments.map((assignment) => (
                                <AssignmentCard
                                    key={assignment.assignment_id}
                                    assignment={assignment}
                                />
                            ))}
                        </div>
                    )}

                </section>

            </main>
        </StudentLayout>
    );
}

export default StudentAssignmentsPage;
