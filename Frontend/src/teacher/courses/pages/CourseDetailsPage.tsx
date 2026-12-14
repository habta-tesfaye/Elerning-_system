
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    BookOpen,
    GraduationCap,
    Calendar,
    Users,
    FileText,
    Pencil
} from "lucide-react";

import api from "../../../services/api";
import TeacherLayout from "../../components/TeacherLayout";
import CourseStatus from "../components/CourseStatus";

import "./CourseDetailsPage.css";

interface Course {
    course_id: number;
    title?: string;
    course_title?: string;
    code?: string;
    course_code?: string;
    category?: string;
    credits?: number;
    description?: string;
    status?: string;
    created_at?: string;
    enrolled_students?: number;
}

function CourseDetailsPage() {
    const { id } = useParams<{ id: string }>();

    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCourse = async () => {
            try {
                setLoading(true);

                const response = await api.get<{
                    success: boolean;
                    data: Course;
                }>(`/teacher/courses/${id}`);

                setCourse(response.data.data);
                setError("");
            } catch (err) {
                console.error("Course details error:", err);
                setError("Unable to load course information.");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            void loadCourse();
        }
    }, [id]);

    return (
        <TeacherLayout>
            <div className="teacher-course-details-page">

                <Link
                    to="/teacher/courses"
                    className="teacher-course-back"
                >
                    <ArrowLeft size={18} />
                    Back to Courses
                </Link>

                {loading && (
                    <div className="teacher-course-details-message">
                        Loading course information...
                    </div>
                )}

                {!loading && error && (
                    <div className="teacher-course-details-error">
                        {error}
                    </div>
                )}

                {!loading && course && (
                    <>
                        <div className="teacher-course-details-header">
                            <div className="teacher-course-details-icon">
                                <BookOpen size={32} />
                            </div>

                            <div className="teacher-course-details-title">
                                <span>COURSE INFORMATION</span>

                                <h1>
                                    {course.title ||
                                        course.course_title ||
                                        "Untitled Course"}
                                </h1>

                                <p>
                                    Course Code:{" "}
                                    {course.code ||
                                        course.course_code ||
                                        "Not available"}
                                </p>
                            </div>

                            <Link
                                to={`/teacher/courses/edit/${course.course_id}`}
                                className="teacher-course-edit-button"
                            >
                                <Pencil size={17} />
                                Edit Course
                            </Link>
                        </div>

                        <div className="teacher-course-details-grid">

                            <div className="teacher-course-detail-card">
                                <div className="teacher-course-detail-icon blue">
                                    <GraduationCap size={22} />
                                </div>
                                <div>
                                    <span>Credits</span>
                                    <h3>{course.credits ?? 0}</h3>
                                </div>
                            </div>

                            <div className="teacher-course-detail-card">
                                <div className="teacher-course-detail-icon green">
                                    <Users size={22} />
                                </div>
                                <div>
                                    <span>Enrolled Students</span>
                                    <h3>{course.enrolled_students ?? 0}</h3>
                                </div>
                            </div>

                            <div className="teacher-course-detail-card">
                                <div className="teacher-course-detail-icon purple">
                                    <FileText size={22} />
                                </div>
                                <div>
                                    <span>Category</span>
                                    <h3>{course.category || "General"}</h3>
                                </div>
                            </div>

                        </div>

                        <section className="teacher-course-description-card">
                            <div className="teacher-course-description-heading">
                                <h2>Course Description</h2>
                                <CourseStatus status={course.status || "draft"} />
                            </div>

                            <p>
                                {course.description ||
                                    "No course description has been added yet."}
                            </p>
                        </section>

                        <section className="teacher-course-additional-card">
                            <h2>Additional Information</h2>

                            <div>
                                <span>
                                    <Calendar size={17} />
                                    Created Date
                                </span>

                                <strong>
                                    {course.created_at
                                        ? new Date(course.created_at).toLocaleDateString()
                                        : "Not available"}
                                </strong>
                            </div>
                        </section>
                    </>
                )}

            </div>
        </TeacherLayout>
    );
}

export default CourseDetailsPage;
