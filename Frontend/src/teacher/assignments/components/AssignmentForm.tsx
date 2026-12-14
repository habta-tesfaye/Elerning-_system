
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import type {
    AssignmentInput,
    TeacherAssignment
} from "../services/assignments.service";

import {
    getTeacherCourses,
    type TeacherCourse
} from "../../lessons/services/lessons.service";

interface AssignmentFormProps {
    initialData?: TeacherAssignment;
    onSubmit: (data: AssignmentInput) => void | Promise<void>;
    onCancel: () => void;
}

const AssignmentForm = ({
    initialData,
    onSubmit,
    onCancel
}: AssignmentFormProps) => {
    const [courses, setCourses] = useState<TeacherCourse[]>([]);
    const [courseId, setCourseId] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [instructions, setInstructions] = useState("");
    const [attachmentUrl, setAttachmentUrl] = useState("");
    const [totalMarks, setTotalMarks] = useState("100");
    const [dueDate, setDueDate] = useState("");

    const [loadingCourses, setLoadingCourses] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load courses belonging to the logged-in teacher.
    useEffect(() => {
        const loadCourses = async () => {
            try {
                const result = await getTeacherCourses();
                setCourses(result);
            } catch {
                setError("Failed to load your courses.");
            } finally {
                setLoadingCourses(false);
            }
        };

        void loadCourses();
    }, []);

    // Load existing assignment when editing.
    useEffect(() => {
        if (initialData) {
            setCourseId(String(initialData.course_id));
            setTitle(initialData.title);
            setDescription(initialData.description ?? "");
            setInstructions(initialData.instructions ?? "");
            setAttachmentUrl(initialData.attachment_url ?? "");
            setTotalMarks(String(initialData.total_marks));
            setDueDate(
                initialData.due_date
                    ? String(initialData.due_date).slice(0, 10)
                    : ""
            );
        } else {
            setCourseId("");
            setTitle("");
            setDescription("");
            setInstructions("");
            setAttachmentUrl("");
            setTotalMarks("100");
            setDueDate("");
        }
    }, [initialData]);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setError("");

        if (!courseId || !title.trim()) {
            setError("Please select a course and enter an assignment title.");
            return;
        }

        if (Number(totalMarks) <= 0) {
            setError("Total marks must be greater than zero.");
            return;
        }

        try {
            setSaving(true);

            await onSubmit({
                course_id: Number(courseId),
                title: title.trim(),
                description: description.trim(),
                instructions: instructions.trim(),
                attachment_url: attachmentUrl.trim(),
                total_marks: Number(totalMarks),
                due_date: dueDate || undefined
            });
        } catch {
            setError("Failed to save assignment. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <form className="assignment-form" onSubmit={handleSubmit}>
            <h2>
                {initialData ? "Edit Assignment" : "Create Assignment"}
            </h2>

            {error && (
                <p className="form-error">{error}</p>
            )}

            <label htmlFor="course_id">Select Course</label>

            <select
                id="course_id"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                disabled={loadingCourses || saving}
                required
            >
                <option value="">
                    {loadingCourses ? "Loading courses..." : "Choose a course"}
                </option>

                {courses.map((course) => (
                    <option
                        key={course.course_id}
                        value={course.course_id}
                    >
                        {course.course_title} ({course.course_code})
                    </option>
                ))}
            </select>

            {!loadingCourses && courses.length === 0 && (
                <p>No courses found. Create a course first.</p>
            )}

            <label htmlFor="assignment-title">
                Assignment Title
            </label>

            <input
                id="assignment-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Enter assignment title"
                required
            />

            <label htmlFor="description">Description</label>

            <textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the assignment"
                rows={3}
            />

            <label htmlFor="instructions">Instructions</label>

            <textarea
                id="instructions"
                value={instructions}
                onChange={(event) => setInstructions(event.target.value)}
                placeholder="Enter instructions for students"
                rows={4}
            />

            <label htmlFor="attachment-url">
                Attachment URL
            </label>

            <input
                id="attachment-url"
                type="url"
                value={attachmentUrl}
                onChange={(event) => setAttachmentUrl(event.target.value)}
                placeholder="https://example.com/file"
            />

            <label htmlFor="total-marks">Total Marks</label>

            <input
                id="total-marks"
                type="number"
                min="1"
                value={totalMarks}
                onChange={(event) => setTotalMarks(event.target.value)}
                required
            />

            <label htmlFor="due-date">Due Date</label>

            <input
                id="due-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
            />

            <div className="assignment-form-actions">
                <button type="submit" disabled={saving || loadingCourses}>
                    {saving ? "Saving..." : "Save Assignment"}
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={saving}
                >
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default AssignmentForm;
