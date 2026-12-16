import { useCallback, useEffect, useState } from "react";

import StudentLayout from "../../components/StudentLayout";

import CourseList from "../components/CourseList";

import {
    getStudentCourses,
    type StudentCourse
} from "../services/courses.service";

import "./StudentCoursesPage.css";

function StudentCoursesPage() {
    const [courses, setCourses] = useState<StudentCourse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadCourses = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getStudentCourses();

            setCourses(data);
        } catch (err) {
            console.error("Student courses error:", err);

            setError(
                "Unable to load your courses. Please check your connection and try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadCourses();
    }, [loadCourses]);

    return (
        <StudentLayout>
            <div className="student-courses-page">

                {/* Page Header */}
                <div className="student-courses-header">
                    <div>
                        <span className="courses-page-label">
                            MY LEARNING
                        </span>

                        <h1>My Courses</h1>

                        <p>
                            Explore your enrolled courses, continue learning,
                            and track your academic journey.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="courses-refresh-button"
                        onClick={loadCourses}
                        disabled={loading}
                    >
                        <span>↻</span>
                        {loading ? "Loading..." : "Refresh Courses"}
                    </button>
                </div>

                {/* Course Summary */}
                {!loading && !error && (
                    <div className="courses-summary">
                        <div className="courses-summary-icon">
                            📚
                        </div>

                        <div>
                            <span>Total Enrolled Courses</span>
                            <strong>{courses.length}</strong>
                        </div>
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="courses-loading">
                        <div className="courses-spinner"></div>

                        <h3>Loading Your Courses</h3>

                        <p>
                            Please wait while we retrieve your learning information.
                        </p>
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="courses-error">
                        <div className="courses-error-icon">!</div>

                        <h3>Something Went Wrong</h3>

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={loadCourses}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Courses */}
                {!loading && !error && (
                    <section className="courses-content">

                        <div className="courses-section-heading">
                            <div>
                                <h2>Your Learning Materials</h2>

                                <p>
                                    Access your courses and continue your studies.
                                </p>
                            </div>

                            <span className="courses-count">
                                {courses.length}{" "}
                                {courses.length === 1 ? "Course" : "Courses"}
                            </span>
                        </div>

                        <CourseList courses={courses} />

                    </section>
                )}

            </div>
        </StudentLayout>
    );
}

export default StudentCoursesPage;