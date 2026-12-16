
import { useCallback, useEffect, useMemo, useState } from "react";

import StudentLayout from "../../components/StudentLayout";
import LessonCard from "../components/LessonCard";

import {
    getStudentLessons,
    type StudentLesson,
} from "../services/lessons.service";

import {
    getMyCourses,
    type Course,
} from "../../enrollment/services/enrollment.service";

import "./StudentLessonsPage.css";

function StudentLessonsPage() {
    const [lessons, setLessons] = useState<StudentLesson[]>([]);
    const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedCourse, setSelectedCourse] = useState("all");

    // Load enrolled courses and their lessons.
    const loadLessons = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [lessonData, courseData] = await Promise.all([
                getStudentLessons(),
                getMyCourses(),
            ]);

            setLessons(lessonData);
            setEnrolledCourses(courseData);
        } catch (err) {
            console.error("Student lessons error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load your lessons. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadLessons();
    }, [loadLessons]);

    // Use enrolled courses, not lesson records.
    // This includes courses that do not have lessons yet.
    const courses = useMemo(() => {
        return enrolledCourses.map((course) => ({
            id: course.course_id,
            title: course.course_title || `Course #${course.course_id}`,
        }));
    }, [enrolledCourses]);

    // Count lessons belonging to each enrolled course.
    const courseLessonCounts = useMemo(() => {
        const counts = new Map<number, number>();

        enrolledCourses.forEach((course) => {
            counts.set(course.course_id, 0);
        });

        lessons.forEach((lesson) => {
            counts.set(
                lesson.course_id,
                (counts.get(lesson.course_id) || 0) + 1
            );
        });

        return counts;
    }, [lessons, enrolledCourses]);

    // Search and filter lessons.
    const filteredLessons = useMemo(() => {
        return lessons.filter((lesson) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (lesson.lesson_title || "")
                    .toLowerCase()
                    .includes(searchText) ||
                (lesson.course_title || "")
                    .toLowerCase()
                    .includes(searchText) ||
                (lesson.lesson_description || "")
                    .toLowerCase()
                    .includes(searchText);

            const matchesCourse =
                selectedCourse === "all" ||
                lesson.course_id === Number(selectedCourse);

            return matchesSearch && matchesCourse;
        });
    }, [lessons, search, selectedCourse]);

    return (
        <StudentLayout>
            <div className="student-lessons-page">

                <div className="student-lessons-header">
                    <div>
                        <span className="lessons-page-label">
                            LEARNING CENTER
                        </span>

                        <h1>My Lessons</h1>

                        <p>
                            Access lessons and learning materials
                            from your enrolled courses.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="lessons-refresh-button"
                        onClick={() => void loadLessons()}
                        disabled={loading}
                    >
                        ↻ {loading ? "Loading..." : "Refresh Lessons"}
                    </button>
                </div>

                {!loading && !error && (
                    <>
                        <div className="lessons-summary">
                            <div className="lessons-summary-icon">
                                📚
                            </div>

                            <div>
                                <span>Total Lessons</span>
                                <strong>{lessons.length}</strong>
                            </div>

                            <div className="lessons-summary-divider"></div>

                            <div>
                                <span>Enrolled Courses</span>
                                <strong>{courses.length}</strong>
                            </div>
                        </div>

                        {/* All enrolled courses, including empty courses */}
                        <section className="enrolled-lessons-courses">
                            <h2>My Enrolled Courses</h2>

                            <div className="enrolled-lessons-courses-grid">
                                {courses.map((course) => {
                                    const total =
                                        courseLessonCounts.get(course.id) || 0;

                                    return (
                                        <div
                                            className="enrolled-lessons-course-card"
                                            key={course.id}
                                        >
                                            <h3>{course.title}</h3>

                                            <p>
                                                {total} {total === 1 ? "Lesson" : "Lessons"}
                                            </p>

                                            {total === 0 && (
                                                <span>
                                                    No lessons available yet
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {lessons.length > 0 && (
                            <div className="lessons-filter-panel">
                                <div className="lessons-search">
                                    <span>⌕</span>

                                    <input
                                        type="search"
                                        placeholder="Search lessons or courses..."
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                    />
                                </div>

                                <select
                                    value={selectedCourse}
                                    onChange={(event) =>
                                        setSelectedCourse(event.target.value)
                                    }
                                >
                                    <option value="all">All Courses</option>

                                    {courses.map((course) => (
                                        <option
                                            key={course.id}
                                            value={course.id}
                                        >
                                            {course.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </>
                )}

                {loading && (
                    <div className="lessons-loading">
                        <div className="lessons-spinner"></div>
                        <h3>Loading Your Lessons</h3>
                        <p>
                            Please wait while we retrieve your learning materials.
                        </p>
                    </div>
                )}

                {!loading && error && (
                    <div className="lessons-error">
                        <h3>Unable to Load Lessons</h3>
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => void loadLessons()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <section className="lessons-list-section">
                        <div className="lessons-section-heading">
                            <div>
                                <h2>Your Learning Materials</h2>
                                <p>Choose a lesson to start learning.</p>
                            </div>

                            <span>{filteredLessons.length} Lessons</span>
                        </div>

                        {filteredLessons.length > 0 ? (
                            <div className="student-lessons-grid">
                                {filteredLessons.map((lesson) => (
                                    <LessonCard
                                        key={lesson.lesson_id}
                                        lesson={lesson}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="lessons-empty">
                                <div>📖</div>
                                <h3>No Lessons Found</h3>

                                <p>
                                    {lessons.length === 0
                                        ? "You are enrolled in courses, but your teachers have not added lessons yet."
                                        : "Try changing your search or course filter."}
                                </p>
                            </div>
                        )}
                    </section>
                )}
            </div>
        </StudentLayout>
    );
}

export default StudentLessonsPage;
