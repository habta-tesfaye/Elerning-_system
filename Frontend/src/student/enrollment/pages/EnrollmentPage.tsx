
import { useCallback, useEffect, useState } from "react";

import {
    getAvailableCourses,
    getMyCourses,
    enrollStudent,
    unenrollStudent,
    type Course,
} from "../services/enrollment.service";

import EnrolledCourseCard from "../components/EnrolledCourseCard";

import "./EnrollmentPage.css";

function EnrollmentPage() {
    const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [processingCourseId, setProcessingCourseId] =
        useState<number | null>(null);

    // Load available and enrolled courses.
    const loadCourses = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [availableResult, enrolledResult] = await Promise.all([
                getAvailableCourses(),
                getMyCourses(),
            ]);

            setAvailableCourses(availableResult);
            setCourses(enrolledResult);
        } catch (err) {
            console.error("Loading courses failed:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load courses. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadCourses();
    }, [loadCourses]);

    // Refresh both course lists after an enrollment change.
    const refreshCourses = async () => {
        const [availableResult, enrolledResult] = await Promise.all([
            getAvailableCourses(),
            getMyCourses(),
        ]);

        setAvailableCourses(availableResult);
        setCourses(enrolledResult);
    };

    // Enroll in a course.
    const handleEnroll = async (courseId: number) => {
        try {
            setProcessingCourseId(courseId);
            setError("");
            setSuccess("");

            const result = await enrollStudent(courseId);

            setSuccess(result.message || "Course enrollment successful.");

            await refreshCourses();
        } catch (err) {
            console.error("Course enrollment failed:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to enroll in this course."
            );
        } finally {
            setProcessingCourseId(null);
        }
    };

    // Unenroll from a course after confirmation.
    const handleUnenroll = async (
        courseId: number,
        courseTitle: string
    ) => {
        const confirmed = window.confirm(
            `Are you sure you want to unenroll from "${courseTitle}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setProcessingCourseId(courseId);
            setError("");
            setSuccess("");

            const result = await unenrollStudent(courseId);

            setSuccess(
                result.message || "You have successfully unenrolled."
            );

            await refreshCourses();
        } catch (err) {
            console.error("Course unenrollment failed:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to unenroll from this course."
            );
        } finally {
            setProcessingCourseId(null);
        }
    };

    return (
        <div className="enrollment-page">

            {/* Page heading */}
            <div className="enrollment-page-header">
                <h1>Course Enrollment</h1>

                <p>
                    Explore available courses, enroll in courses you want
                    to study, or manage your current enrollments.
                </p>
            </div>

            {/* Success message */}
            {success && (
                <div className="enrollment-success">
                    {success}
                </div>
            )}

            {/* Error message */}
            {error && (
                <div className="enrollment-page-error">
                    {error}
                </div>
            )}

            {loading ? (
                <p className="enrollment-loading">
                    Loading courses...
                </p>
            ) : (
                <>
                    {/* Available courses */}
                    <section className="available-courses-section">

                        <div className="enrollment-section-heading">
                            <h2>Available Courses</h2>

                            <span>
                                {availableCourses.length} Courses
                            </span>
                        </div>

                        {availableCourses.length === 0 ? (
                            <div className="enrollment-empty">
                                <div>📚</div>

                                <h3>No Available Courses</h3>

                                <p>
                                    There are currently no published courses
                                    available for enrollment.
                                </p>
                            </div>
                        ) : (
                            <div className="enrollment-course-grid">

                                {availableCourses.map((course) => {
                                    const alreadyEnrolled =
                                        Number(course.is_enrolled) === 1;

                                    const isCompleted =
                                        course.enrollment_status === "completed";

                                    const isProcessing =
                                        processingCourseId === course.course_id;

                                    return (
                                        <div
                                            className="available-course-card"
                                            key={course.course_id}
                                        >
                                            <div className="available-course-icon">
                                                📘
                                            </div>

                                            <div className="available-course-content">

                                                <span className="available-course-category">
                                                    {course.category || "General"}
                                                </span>

                                                <h3>
                                                    {course.course_title}
                                                </h3>

                                                <p className="available-course-code">
                                                    Course Code: {course.course_code}
                                                </p>

                                                <p className="available-course-description">
                                                    {course.description ||
                                                        "No course description available."}
                                                </p>

                                                <p className="available-course-credits">
                                                    <strong>Credit Hours:</strong>{" "}
                                                    {course.credit_hours}
                                                </p>

                                                <p className="available-course-teacher">
                                                    <strong>Teacher:</strong>{" "}
                                                    {course.teacher_first_name
                                                        ? `${course.teacher_first_name} ${course.teacher_last_name || ""}`
                                                        : course.teacher_email || "Not assigned"}
                                                </p>

                                                <div className="available-course-actions">

                                                    {alreadyEnrolled ? (
                                                        isCompleted ? (
                                                            <button
                                                                type="button"
                                                                className="completed-button"
                                                                disabled
                                                            >
                                                                ✓ Course Completed
                                                            </button>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                className="unenroll-button"
                                                                onClick={() =>
                                                                    void handleUnenroll(
                                                                        course.course_id,
                                                                        course.course_title
                                                                    )
                                                                }
                                                                disabled={
                                                                    processingCourseId !== null
                                                                }
                                                            >
                                                                {isProcessing
                                                                    ? "Processing..."
                                                                    : "Unenroll"}
                                                            </button>
                                                        )
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="enroll-now-button"
                                                            onClick={() =>
                                                                void handleEnroll(course.course_id)
                                                            }
                                                            disabled={
                                                                processingCourseId !== null
                                                            }
                                                        >
                                                            {isProcessing
                                                                ? "Enrolling..."
                                                                : "Enroll Now"}
                                                        </button>
                                                    )}

                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                            </div>
                        )}

                    </section>

                    {/* My enrolled courses */}
                    <section className="my-enrolled-courses">

                        <div className="enrollment-section-heading">
                            <h2>My Enrolled Courses</h2>

                            <span>
                                {courses.length} Courses
                            </span>
                        </div>

                        {courses.length === 0 ? (
                            <div className="enrollment-empty">
                                <div>📚</div>

                                <h3>No Courses Yet</h3>

                                <p>
                                    You have not enrolled in any courses.
                                    Choose a course above to get started.
                                </p>
                            </div>
                        ) : (
                            <div className="enrollment-course-grid">

                                {courses.map((course) => (
                                    <EnrolledCourseCard
                                        key={course.course_id}
                                        course={course}
                                    />
                                ))}

                            </div>
                        )}

                    </section>
                </>
            )}

        </div>
    );
}

export default EnrollmentPage;
