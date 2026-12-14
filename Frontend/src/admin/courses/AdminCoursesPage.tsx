
import { useEffect, useMemo, useState } from "react";
import {
    CheckCircle,
    RefreshCw,
    BookOpen,
    XCircle
} from "lucide-react";

import {
    getAllTeacherCourses,
    approveAndPublishCourse,
    rejectCourse,
    type PendingCourse
} from "./adminCourses.service";

import "./AdminCoursesPage.css";

type CourseFilter = "all" | "pending" | "published" | "rejected";

const AdminCoursesPage = () => {
    const [courses, setCourses] = useState<PendingCourse[]>([]);
    const [filter, setFilter] = useState<CourseFilter>("all");

    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchCourses = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllTeacherCourses();
            setCourses(data);
        } catch (err) {
            console.error("Load courses error:", err);
            setError("Failed to load teacher courses.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchCourses();
    }, []);

    // Approve and publish course
    const handleApprove = async (courseId: number) => {
        try {
            setProcessingId(courseId);
            setError("");
            setSuccess("");

            await approveAndPublishCourse(courseId);

            setSuccess(
                `Course ${courseId} approved and published successfully.`
            );

            await fetchCourses();
        } catch (err) {
            console.error("Approve course error:", err);
            setError("Failed to approve course.");
        } finally {
            setProcessingId(null);
        }
    };

    // Reject course
    const handleReject = async (courseId: number) => {
        const feedback = window.prompt(
            "Enter the reason for rejecting this course:"
        );

        if (!feedback || !feedback.trim()) {
            return;
        }

        try {
            setProcessingId(courseId);
            setError("");
            setSuccess("");

            await rejectCourse(courseId, feedback.trim());

            setSuccess(`Course ${courseId} rejected successfully.`);

            await fetchCourses();
        } catch (err) {
            console.error("Reject course error:", err);
            setError("Failed to reject course.");
        } finally {
            setProcessingId(null);
        }
    };

    // Count courses by status
    const pendingCount = courses.filter(
        course => course.approval_status === "pending"
    ).length;

    const publishedCount = courses.filter(
        course =>
            course.status === "published" &&
            course.approval_status === "approved"
    ).length;

    const rejectedCount = courses.filter(
        course => course.approval_status === "rejected"
    ).length;

    // Filter courses
    const filteredCourses = useMemo(() => {
        return courses.filter(course => {
            if (filter === "pending") {
                return course.approval_status === "pending";
            }

            if (filter === "published") {
                return (
                    course.status === "published" &&
                    course.approval_status === "approved"
                );
            }

            if (filter === "rejected") {
                return course.approval_status === "rejected";
            }

            return true;
        });
    }, [courses, filter]);

    return (
        <div className="admin-courses-page">

            <div className="admin-courses-header">
                <div>
                    <h1>Course Management</h1>
                    <p>
                        View, approve, reject, and monitor teacher courses.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-course-refresh"
                    onClick={() => void fetchCourses()}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="admin-course-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="admin-course-success">
                    {success}
                </div>
            )}

            <div className="admin-course-summary">
                <div>
                    <BookOpen size={25} />
                    <span>All Courses</span>
                    <strong>{courses.length}</strong>
                </div>

                <div>
                    <span>Pending</span>
                    <strong>{pendingCount}</strong>
                </div>

                <div>
                    <span>Published</span>
                    <strong>{publishedCount}</strong>
                </div>

                <div>
                    <span>Rejected</span>
                    <strong>{rejectedCount}</strong>
                </div>
            </div>

            <div className="admin-course-filters">
                <button
                    type="button"
                    className={filter === "all" ? "active" : ""}
                    onClick={() => setFilter("all")}
                >
                    All Courses
                </button>

                <button
                    type="button"
                    className={filter === "pending" ? "active" : ""}
                    onClick={() => setFilter("pending")}
                >
                    Pending
                </button>

                <button
                    type="button"
                    className={filter === "published" ? "active" : ""}
                    onClick={() => setFilter("published")}
                >
                    Published
                </button>

                <button
                    type="button"
                    className={filter === "rejected" ? "active" : ""}
                    onClick={() => setFilter("rejected")}
                >
                    Rejected
                </button>
            </div>

            <div className="admin-course-table-wrapper">

                {loading ? (
                    <p className="admin-course-message">
                        Loading courses...
                    </p>
                ) : filteredCourses.length === 0 ? (
                    <p className="admin-course-message">
                        No courses found in this section.
                    </p>
                ) : (
                    <table className="admin-course-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Course Title</th>
                                <th>Course Code</th>
                                <th>Teacher</th>
                                <th>Course Status</th>
                                <th>Approval Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCourses.map(course => (
                                <tr key={course.course_id}>
                                    <td>{course.course_id}</td>

                                    <td>{course.course_title}</td>

                                    <td>{course.course_code || "N/A"}</td>

                                    <td>{course.teacher_email || "N/A"}</td>

                                    <td>{course.status}</td>

                                    <td>
                                        <span
                                            className={`admin-course-status ${course.approval_status}`}
                                        >
                                            {course.approval_status.replace(
                                                "_",
                                                " "
                                            )}
                                        </span>
                                    </td>

                                    <td>
                                        {course.approval_status === "pending" ? (
                                            <div className="admin-course-actions">
                                                <button
                                                    type="button"
                                                    className="admin-course-publish"
                                                    onClick={() =>
                                                        void handleApprove(course.course_id)
                                                    }
                                                    disabled={processingId !== null}
                                                >
                                                    <CheckCircle size={16} />
                                                    {processingId === course.course_id
                                                        ? "Processing..."
                                                        : "Approve"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-course-reject"
                                                    onClick={() =>
                                                        void handleReject(course.course_id)
                                                    }
                                                    disabled={processingId !== null}
                                                >
                                                    <XCircle size={16} />
                                                    Reject
                                                </button>
                                            </div>
                                        ) : (
                                            <span>—</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

            </div>
        </div>
    );
};

export default AdminCoursesPage;
