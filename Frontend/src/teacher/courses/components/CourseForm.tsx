
import { useState } from "react";
import {
    BookOpen,
    FileText,
    Tag,
    GraduationCap,
    Save
} from "lucide-react";
import "./CourseForm.css";
interface CourseFormData {
    title: string;
    code: string;
    category: string;
    description: string;
    credits: number;
}

interface CourseFormProps {
    initialData?: Partial<CourseFormData>;
    submitLabel?: string;
    onSubmit: (data: CourseFormData) => Promise<void> | void;
}

function CourseForm({
    initialData,
    submitLabel = "Save Course",
    onSubmit
}: CourseFormProps) {
    const [formData, setFormData] = useState<CourseFormData>({
        title: initialData?.title ?? "",
        code: initialData?.code ?? "",
        category: initialData?.category ?? "",
        description: initialData?.description ?? "",
        credits: initialData?.credits ?? 3
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: name === "credits" ? Number(value) : value
        }));
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");

        if (!formData.title.trim() || !formData.code.trim()) {
            setError("Course title and course code are required.");
            return;
        }

        try {
            setLoading(true);
            await onSubmit(formData);
        } catch (err) {
            console.error("Course form error:", err);
            setError("Unable to save the course. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="teacher-course-form" onSubmit={handleSubmit}>

            <div className="teacher-course-form-heading">
                <div className="teacher-course-form-heading-icon">
                    <BookOpen size={25} />
                </div>
                <div>
                    <h2>Course Information</h2>
                    <p>Enter the details of your teaching course.</p>
                </div>
            </div>

            {error && (
                <div className="teacher-course-form-error">
                    {error}
                </div>
            )}

            <div className="teacher-course-form-grid">

                <div className="teacher-course-form-group">
                    <label htmlFor="title">Course Title *</label>
                    <div className="teacher-course-form-input">
                        <BookOpen size={18} />
                        <input
                            id="title"
                            name="title"
                            type="text"
                            placeholder="e.g. Programming Fundamentals"
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="teacher-course-form-group">
                    <label htmlFor="code">Course Code *</label>
                    <div className="teacher-course-form-input">
                        <Tag size={18} />
                        <input
                            id="code"
                            name="code"
                            type="text"
                            placeholder="e.g. CS102"
                            value={formData.code}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="teacher-course-form-group">
                    <label htmlFor="category">Category *</label>
                    <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select category</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Information Technology">Information Technology</option>
                        <option value="Mathematics">Mathematics</option>
                        <option value="Science">Science</option>
                        <option value="Business">Business</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div className="teacher-course-form-group">
                    <label htmlFor="credits">Course Credits</label>
                    <div className="teacher-course-form-input">
                        <GraduationCap size={18} />
                        <input
                            id="credits"
                            name="credits"
                            type="number"
                            min="1"
                            max="10"
                            value={formData.credits}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="teacher-course-form-group full-width">
                    <label htmlFor="description">Course Description</label>
                    <div className="teacher-course-form-textarea">
                        <FileText size={18} />
                        <textarea
                            id="description"
                            name="description"
                            rows={5}
                            placeholder="Describe the course objectives and learning content..."
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>
                </div>

            </div>

            <div className="teacher-course-form-footer">
                <button type="submit" disabled={loading}>
                    <Save size={18} />
                    {loading ? "Saving..." : submitLabel}
                </button>
            </div>

        </form>
    );
}

export default CourseForm;
