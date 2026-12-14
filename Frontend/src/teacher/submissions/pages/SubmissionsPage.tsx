
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import SubmissionsTable from "../components/SubmissionsTable";

import {
    getAssignmentSubmissions
} from "../services/submissions.service";

import type {
    StudentSubmission
} from "../services/submissions.service";

import {
    getTeacherAssignments
} from "../../assignments/services/assignments.service";

import type {
    TeacherAssignment
} from "../../assignments/services/assignments.service";

import "./SubmissionsPage.css";

const SubmissionsPage = () => {
    const navigate = useNavigate();

    const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadSubmissions = async () => {
            try {
                setLoading(true);
                setError("");

                // Get all assignments belonging to this teacher
                const assignments: TeacherAssignment[] =
                    await getTeacherAssignments();

                // Get submissions for each assignment
                const submissionResults = await Promise.all(
                    assignments.map((assignment) =>
                        getAssignmentSubmissions(assignment.assignment_id)
                    )
                );

                // Combine all submissions into one array
                const allSubmissions = submissionResults.flat();

                setSubmissions(allSubmissions);
            } catch (err) {
                console.error("Failed to load submissions:", err);
                setError("Failed to load student submissions.");
            } finally {
                setLoading(false);
            }
        };

        loadSubmissions();
    }, []);

    // Open submission details using the grading page
    const handleView = (submissionId: number) => {
        navigate(`/teacher/submissions/grade/${submissionId}`);
    };

    // Open grading page
    const handleGrade = (submissionId: number) => {
        navigate(`/teacher/submissions/grade/${submissionId}`);
    };

    if (loading) {
        return (
            <div className="submissions-page">
                <p>Loading student submissions...</p>
            </div>
        );
    }

    return (
        <div className="submissions-page">

            {/* Page Header */}
            <div className="submissions-page-header">
                <div>
                    <h1>Student Submissions</h1>
                    <p>
                        View and grade your students' assignment submissions.
                    </p>
                </div>

                <div className="submissions-total">
                    Total Submissions: {submissions.length}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="submissions-page-error">
                    {error}
                </div>
            )}

            {/* Submissions Table */}
            {!error && (
                <SubmissionsTable
                    submissions={submissions}
                    onView={handleView}
                    onGrade={handleGrade}
                />
            )}

        </div>
    );
};

export default SubmissionsPage;
