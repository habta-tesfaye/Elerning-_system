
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
            console.error("Loading assignments failed:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load assignments. Please check your connection and try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadAssignments();
    }, [loadAssignments]);

    // Get all enrolled courses, including courses without assignments.
    const courses = useMemo(() => {
        return enrolledCourses.map((course) => ({
            id: course.course_id,
            name: course.course_code
                ? `${course.course_code} - ${course.course_title || "Course"}`
                : course.course_title || `Course ${course.course_id}`
        }));
    }, [enrolledCourses]);

    // Count assignments belonging to each enrolled course.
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

    // Calculate assignment statistics.
    const totalAssignments = assignments.length;

    const submittedAssignments = assignments.filter(
        (assignment) =>
            assignment.submission_id !== null &&
            assignment.submission_id !== undefined
    ).length;

    const pendingAssignments =
        totalAssignments - submittedAssignments;

    const gradedAssignments = assignments.filter(
        (assignment) =>
            assignment.marks_obtained !== null &&
            assignment.marks_obtained !== undefined
    ).length;

    // Search and filter assignments.
    const filteredAssignments = useMemo(() => {
        const searchText = search.trim().toLowerCase();

        return assignments.filter((assignment) => {
            const matchesSearch =
                !searchText ||
                [
                    assignment.title,
                    assignment.description,
                    assignment.instructions,
                    assignment.course_code,
                    assignment.course_title
                ].some((value) =>
                    value?.toLowerCase().includes(searchText)
                );

            const matchesCourse =
                selectedCourse === "all" ||
                String(assignment.course_id) === selectedCourse;

            return matchesSearch && matchesCourse;
        });
    }, [assignments, search, selectedCourse]);

    return (
        <StudentLayout>
            <div className="student-assignments-page">

                {/* Page heading */}
                <header className="assignments-page-header">
                    <div>
                        <span className="assignments-eyebrow">
                            STUDENT LEARNING
                        </span>

                        <h1>My Assignments</h1>

                        <p>
                            View your course assignments, submission
                            progress, marks, and teacher feedback.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="assignments-refresh-button"
                        onClick={() => void loadAssignments()}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "Refresh"}
                    </button>
                </header>

                {/* Error message */}
                {error && (
                    <div className="assignments-error" role="alert">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => void loadAssignments()}
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <section className="assignments-statistics">
                    <article className="assignment-stat-card">
                        <span>Total Assignments</span>
                        <strong>{loading ? "—" : totalAssignments}</strong>
                        <small>Assignments received</small>
                    </article>

                    <article className="assignment-stat-card">
                        <span>Submitted</span>
                        <strong>{loading ? "—" : submittedAssignments}</strong>
                        <small>Assignments submitted</small>
                    </article>

                    <article className="assignment-stat-card">
                        <span>Pending</span>
                        <strong>{loading ? "—" : pendingAssignments}</strong>
                        <small>Not yet submitted</small>
                    </article>

                    <article className="assignment-stat-card">
                        <span>Graded</span>
                        <strong>{loading ? "—" : gradedAssignments}</strong>
                        <small>Assignments graded</small>
                    </article>
                </section>

                {/* All enrolled courses */}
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

                {/* Search and course filter */}
                <section className="assignments-filter-section">
                    <div className="assignments-search">
                        <label htmlFor="assignment-search">
                            Search assignments
                        </label>

                        <input
                            id="assignment-search"
                            type="search"
                            placeholder="Search title, course, or description..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <div className="assignments-course-filter">
                        <label htmlFor="assignment-course">
                            Filter by course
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
                </section>

                {/* Assignment list */}
                <div className="assignments-results-heading">
                    <h2>Assignment List</h2>

                    {!loading && (
                        <span>
                            Showing {filteredAssignments.length} of{" "}
                            {totalAssignments} assignments
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="assignments-loading">
                        <div className="assignments-spinner" />
                        <p>Loading your assignments...</p>
                    </div>
                ) : !error && filteredAssignments.length === 0 ? (
                    <div className="assignments-empty">
                        <h3>
                            {assignments.length === 0
                                ? "No assignments available"
                                : "No matching assignments"}
                        </h3>

                        <p>
                            {assignments.length === 0
                                ? "Your enrolled courses are displayed above. Your teachers have not assigned any work yet."
                                : "Try changing your search text or course filter."}
                        </p>

                        {(search || selectedCourse !== "all") && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setSelectedCourse("all");
                                }}
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <section className="assignments-grid">
                        {filteredAssignments.map((assignment) => (
                            <AssignmentCard
                                key={assignment.assignment_id}
                                assignment={assignment}
                            />
                        ))}
                    </section>
                )}

            </div>
        </StudentLayout>
    );
}

export default StudentAssignmentsPage;
