import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import StudentLayout from "../../components/StudentLayout";

import {
    getStudentCourseById,
    type StudentCourse
} from "../services/courses.service";

import "./CourseDetailsPage.css";

function CourseDetailsPage() {
    const { id } = useParams<{ id: string }>();

    const [course, setCourse] = useState<StudentCourse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadCourse = useCallback(async () => {
        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            setError("Invalid course ID. Please select a valid course.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const data = await getStudentCourseById(Number(id));

            setCourse(data);
        } catch (err) {
            console.error("Course details error:", err);
            setError(
                "Unable to load course details. The course may not exist or you may not be enrolled."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadCourse();
    }, [loadCourse]);

    const isPublished =
        course?.status?.toLowerCase() === "published";

    return (
        <StudentLayout>
            <div className="course-details-page">

                {/* Breadcrumb */}
                <div className="course-details-breadcrumb">
                    <Link to="/student/dashboard">Dashboard</Link>
                    <span>/</span>
                    <Link to="/student/courses">My Courses</Link>
                    <span>/</span>
                    <span>Course Details</span>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="course-details-loading">
                        <div className="course-details-spinner"></div>
                        <h2>Loading Course Details</h2>
                        <p>Please wait while we retrieve your course information.</p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="course-details-error">
                        <div className="course-details-error-icon">!</div>
                        <h2>Unable to Load Course</h2>
                        <p>{error}</p>

                        <div className="course-details-error-actions">
                            <button type="button" onClick={loadCourse}>
                                Try Again
                            </button>

                            <Link to="/student/courses">
                                Back to My Courses
                            </Link>
                        </div>
                    </div>
                )}

                {/* Course information */}
                {!loading && !error && course && (
                    <>
                        <div className="course-details-hero">

                            <div className="course-details-hero-content">
                                <span className="course-details-label">
                                    COURSE INFORMATION
                                </span>

                                <h1>{course.course_title}</h1>

                                <p>
                                    {course.description ||
                                        "Welcome to your course. Explore the learning materials and continue developing your knowledge and skills."}
                                </p>

                                <div className="course-details-hero-meta">
                                    <span>
                                        Course Code: {course.course_code}
                                    </span>

                                    <span>
                                        {course.category || "General"}
                                    </span>
                                </div>
                            </div>

                            <div className="course-details-hero-image">
                                {course.course_image ? (
                                    <img
                                        src={course.course_image}
                                        alt={course.course_title}
                                    />
                                ) : (
                                    <div className="course-details-placeholder">
                                        <span>📚</span>
                                        <p>Learning Starts Here</p>
                                    </div>
                                )}
                            </div>

                        </div>

                        {/* Main content */}
                        <div className="course-details-main">

                            <section className="course-details-information">
                                <div className="course-details-section-heading">
                                    <div>
                                        <span>OVERVIEW</span>
                                        <h2>Course Information</h2>
                                    </div>
                                </div>

                                <div className="course-information-grid">

                                    <div className="course-information-card">
                                        <div className="information-icon blue">
                                            📖
                                        </div>

                                        <div>
                                            <span>Course Code</span>
                                            <strong>{course.course_code}</strong>
                                        </div>
                                    </div>

                                    <div className="course-information-card">
                                        <div className="information-icon purple">
                                            🎓
                                        </div>

                                        <div>
                                            <span>Credit Hours</span>
                                            <strong>{course.credit_hours}</strong>
                                        </div>
                                    </div>

                                    <div className="course-information-card">
                                        <div className="information-icon green">
                                            📂
                                        </div>

                                        <div>
                                            <span>Category</span>
                                            <strong>
                                                {course.category || "General"}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="course-information-card">
                                        <div className="information-icon orange">
                                            ✓
                                        </div>

                                        <div>
                                            <span>Course Status</span>
                                            <strong className={
                                                isPublished
                                                    ? "status-published"
                                                    : "status-other"
                                            }>
                                                {course.status}
                                            </strong>
                                        </div>
                                    </div>

                                </div>
                            </section>

                            {/* Description */}
                            <section className="course-details-description">
                                <span>ABOUT THIS COURSE</span>

                                <h2>Course Description</h2>

                                <p>
                                    {course.description ||
                                        "No detailed description has been provided for this course yet."}
                                </p>
                            </section>

                            {/* Navigation */}
                            <div className="course-details-bottom">
                                <Link
                                    to="/student/courses"
                                    className="course-back-button"
                                >
                                    <span>←</span>
                                    Back to My Courses
                                </Link>

                                <p>
                                    Keep learning and make progress every day!
                                </p>
                            </div>

                        </div>
                    </>
                )}

            </div>
        </StudentLayout>
    );
}

export default CourseDetailsPage;