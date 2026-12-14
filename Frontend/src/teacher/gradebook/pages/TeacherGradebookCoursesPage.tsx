
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { NotebookTabs, Eye, Users } from "lucide-react";

import api from "../../../services/api";

import "./TeacherGradebookCoursesPage.css";

interface TeacherCourse {
    course_id: number;
    title?: string;
    course_title?: string;
    code?: string;
    course_code?: string;
    category?: string;
    credits?: number;
    status?: string;
    enrolled_students?: number;
}

interface CoursesResponse {
    success: boolean;
    data: TeacherCourse[];
}

function TeacherGradebookCoursesPage() {
    const [courses, setCourses] = useState<TeacherCourse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCourses = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get<CoursesResponse>(
                    "/teacher/courses"
                );

                setCourses(response.data.data || []);
            } catch (error) {
                console.error("Failed to load teacher courses:", error);
                setError("Failed to load courses. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        void loadCourses();
    }, []);

    if (loading) {
        return (
            <div className="gradebook-courses-page">
                <p>Loading courses...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="gradebook-courses-page">
                <h2>Gradebook</h2>
                <p className="gradebook-error">{error}</p>
            </div>
        );
    }

    return (
        <div className="gradebook-courses-page">

            <div className="gradebook-courses-header">
                <div>
                    <h1>Gradebook</h1>
                    <p>
                        Select a course to view student grades and
                        assessment performance.
                    </p>
                </div>

                <NotebookTabs size={35} />
            </div>

            <div className="gradebook-course-count">
                <h3>My Courses</h3>
                <span>{courses.length} Courses</span>
            </div>

            {courses.length === 0 ? (
                <div className="gradebook-empty">
                    <BookOpenIcon />
                    <h3>No Courses Found</h3>
                    <p>
                        You have not created any courses yet.
                    </p>
                </div>
            ) : (
                <div className="gradebook-course-grid">

                    {courses.map((course) => (
                        <div
                            className="gradebook-course-card"
                            key={course.course_id}
                        >
                            <div className="gradebook-course-icon">
                                <NotebookTabs size={28} />
                            </div>

                            <h3>
                                {course.title ||
                                    course.course_title ||
                                    "Untitled Course"}
                            </h3>

                            <p className="gradebook-course-code">
                                {course.code || course.course_code || "No Course Code"}
                            </p>

                            <p>
                                Category: {course.category || "General"}
                            </p>

                            <p>
                                Credits: {course.credits ?? 0}
                            </p>

                            <p className="gradebook-students">
                                <Users size={17} />
                                Students: {course.enrolled_students ?? 0}
                            </p>

                            <Link
                                to={`/teacher/gradebook/${course.course_id}`}
                                className="gradebook-view-button"
                            >
                                <Eye size={18} />
                                View Gradebook
                            </Link>
                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

function BookOpenIcon() {
    return <NotebookTabs size={45} />;
}

export default TeacherGradebookCoursesPage;
