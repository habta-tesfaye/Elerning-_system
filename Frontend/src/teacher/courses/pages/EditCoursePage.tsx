
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";

import TeacherLayout from "../../components/TeacherLayout";
import CourseForm from "../components/CourseForm";
import {
    getTeacherCourseById,
    updateTeacherCourse
} from "../services/courses.service";

import "./EditCoursePage.css";

interface CourseFormData {
    title: string;
    code: string;
    category: string;
    description: string;
    credits: number;
}

function EditCoursePage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [course, setCourse] = useState<CourseFormData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCourse = async () => {
            if (!id) {
                setError("Course ID is missing.");
                setLoading(false);
                return;
            }

            try {
                const result = await getTeacherCourseById(Number(id));

                setCourse({
                    title: result.title,
                    code: result.code,
                    category: result.category ?? "",
                    description: result.description ?? "",
                    credits: result.credits ?? 3
                });
            } catch (err) {
                console.error("Load course error:", err);
                setError("Unable to load course for editing.");
            } finally {
                setLoading(false);
            }
        };

        void loadCourse();
    }, [id]);

    const handleUpdate = async (data: CourseFormData) => {
        if (!id) return;

        await updateTeacherCourse(Number(id), data);
        navigate("/teacher/courses");
    };

    return (
        <TeacherLayout>
            <div className="teacher-edit-course-page">

                <Link
                    to="/teacher/courses"
                    className="teacher-edit-course-back"
                >
                    <ArrowLeft size={18} />
                    Back to Courses
                </Link>

                <div className="teacher-edit-course-heading">
                    <div className="teacher-edit-course-icon">
                        <Pencil size={25} />
                    </div>

                    <div>
                        <h1>Edit Course</h1>
                        <p>Update your course information and details.</p>
                    </div>
                </div>

                {loading && (
                    <div className="teacher-edit-course-message">
                        Loading course information...
                    </div>
                )}

                {error && (
                    <div className="teacher-edit-course-error">
                        {error}
                    </div>
                )}

                {!loading && course && (
                    <CourseForm
                        initialData={course}
                        submitLabel="Update Course"
                        onSubmit={handleUpdate}
                    />
                )}

            </div>
        </TeacherLayout>
    );
}

export default EditCoursePage;
