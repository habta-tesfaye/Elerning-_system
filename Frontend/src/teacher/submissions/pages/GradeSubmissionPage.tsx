
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./GradeSubmissionPage.css";
import SubmissionGradingForm from "../components/SubmissionGradingForm";
import "./SubmissionsPage.css";
import {
    getSubmissionById,
    gradeStudentSubmission
} from "../services/submissions.service";

import type { StudentSubmission } from "../services/submissions.service";

import { getTeacherAssignmentById } from "../../assignments/services/assignments.service";

const GradeSubmissionPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [submission, setSubmission] = useState<StudentSubmission | null>(null);
    const [totalMarks, setTotalMarks] = useState(0);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadSubmission = async () => {
            try {
                if (!id) {
                    setError("Submission ID is missing.");
                    return;
                }

                const submissionId = Number(id);

                if (!Number.isInteger(submissionId) || submissionId <= 0) {
                    setError("Invalid submission ID.");
                    return;
                }

                const submissionData = await getSubmissionById(submissionId);
                setSubmission(submissionData);

                const assignment = await getTeacherAssignmentById(
                    submissionData.assignment_id
                );

                setTotalMarks(Number(assignment.total_marks));
            } catch (err) {
                console.error("Failed to load submission:", err);
                setError("Failed to load submission details.");
            } finally {
                setLoading(false);
            }
        };

        loadSubmission();
    }, [id]);

    const handleGrade = async (
        marksObtained: number,
        teacherFeedback: string
    ) => {
        if (!id) return;

        try {
            setSaving(true);
            setError("");

            await gradeStudentSubmission(
                Number(id),
                marksObtained,
                teacherFeedback
            );

            alert("Submission graded successfully!");
            navigate("/teacher/submissions");
        } catch (err) {
            console.error("Failed to grade submission:", err);
            setError("Failed to save grade. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div>Loading submission...</div>;
    }

    if (error && !submission) {
        return <div className="submission-error">{error}</div>;
    }

    if (!submission) {
        return <div>Submission not found.</div>;
    }

    return (
        <div className="grade-submission-page">
            <h1>Grade Submission</h1>

            <div className="submission-information">
                <p>
                    <strong>Submission ID:</strong>{" "}
                    {submission.submission_id}
                </p>

                <p>
                    <strong>Student ID:</strong>{" "}
                    {submission.student_id}
                </p>

                <p>
                    <strong>Assignment ID:</strong>{" "}
                    {submission.assignment_id}
                </p>

                <p>
                    <strong>Submitted At:</strong>{" "}
                    {new Date(submission.submitted_at).toLocaleString()}
                </p>

                <p>
                    <strong>Answer:</strong>{" "}
                    {submission.answer_text || "No text answer provided"}
                </p>

                {submission.file_url && (
                    <p>
                        <strong>Attachment:</strong>{" "}
                        <a
                            href={submission.file_url}
                            target="_blank"
                            rel="noreferrer"
                        >
                            View submitted file
                        </a>
                    </p>
                )}
            </div>

            {error && <p className="submission-error">{error}</p>}

            <SubmissionGradingForm
                totalMarks={totalMarks}
                onSubmit={handleGrade}
                onCancel={() => navigate("/teacher/submissions")}
                loading={saving}
            />
        </div>
    );
};

export default GradeSubmissionPage;
