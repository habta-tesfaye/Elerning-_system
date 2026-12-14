
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./TeacherGradebookPage.css";
import GradebookSummary from "../components/GradebookSummary";
import GradebookTable from "../components/GradebookTable";
import StudentAssessmentDetails from "../components/StudentAssessmentDetails";

import {
    getTeacherGradebook
} from "../services/gradebook.service";

import type {
    GradebookData,
    GradebookStudent
} from "../services/gradebook.service";

function TeacherGradebookPage() {
    const { courseId } = useParams<{ courseId: string }>();

    const [gradebook, setGradebook] = useState<GradebookData | null>(null);
    const [selectedStudent, setSelectedStudent] =
        useState<GradebookStudent | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadGradebook = async () => {
            if (!courseId || !Number.isInteger(Number(courseId)) ||
                Number(courseId) <= 0) {
                setError("Invalid course ID.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const result = await getTeacherGradebook(Number(courseId));

                setGradebook(result);
            } catch (err) {
                console.error("Gradebook loading error:", err);
                setError("Unable to load course gradebook.");
            } finally {
                setLoading(false);
            }
        };

        void loadGradebook();
    }, [courseId]);

    if (loading) {
        return <p>Loading gradebook...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!gradebook) {
        return <p>No gradebook data available.</p>;
    }

    return (
        <div className="teacher-gradebook-page">
            <h1>Course Gradebook</h1>

            <GradebookSummary data={gradebook} />

            <GradebookTable
                students={gradebook.students}
                onSelectStudent={setSelectedStudent}
            />

            {selectedStudent && (
                <StudentAssessmentDetails
                    student={selectedStudent}
                />
            )}
        </div>
    );
}

export default TeacherGradebookPage;
