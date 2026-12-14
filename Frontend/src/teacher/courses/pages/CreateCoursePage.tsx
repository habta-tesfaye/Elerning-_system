
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";

import api from "../../../services/api";
import TeacherLayout from "../../components/TeacherLayout";
import CourseForm from "../components/CourseForm";

import "./CreateCoursePage.css";

interface CourseFormData {
    title: string;
    code: string;
    category: string;
    description: string;
    credits: number;
}

function CreateCoursePage() {
    const navigate = useNavigate();

    const handleCreateCourse = async (data: CourseFormData) => {
        await api.post("/teacher/courses", {
            course_title: data.title,
            course_code: data.code,
            category: data.category,
            description: data.description,
            credit_hours: data.credits
        });

        navigate("/teacher/courses");
    };

    return (
        <TeacherLayout>
            <div className="teacher-create-course-page">

                <Link
                    to="/teacher/courses"
                    className="teacher-create-course-back"
                >
                    <ArrowLeft size={18} />
                    Back to Courses
                </Link>

                <div className="teacher-create-course-heading">
                    <div className="teacher-create-course-icon">
                        <Plus size={26} />
                    </div>

                    <div>
                        <h1>Create New Course</h1>
                        <p>
                            Add a new course to your teaching program.
                        </p>
                    </div>
                </div>

                <div className="teacher-create-course-content">
                    <CourseForm
                        submitLabel="Create Course"
                        onSubmit={handleCreateCourse}
                    />
                </div>

            </div>
        </TeacherLayout>
    );
}

export default CreateCoursePage;
