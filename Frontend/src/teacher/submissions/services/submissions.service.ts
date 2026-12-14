
import api from "../../../services/api";

export interface StudentSubmission {
    submission_id: number;
    assignment_id: number;
    student_id: number;
    answer_text: string | null;
    file_url: string | null;
    submitted_at: string;
    marks_obtained: number | null;
    teacher_feedback: string | null;
    status: "submitted" | "late" | "graded" | "resubmission";
}

interface SubmissionListResponse {
    success: boolean;
    total: number;
    data: StudentSubmission[];
}

interface SingleSubmissionResponse {
    success: boolean;
    message?: string;
    data: StudentSubmission;
}

// Get all submissions for an assignment
export const getAssignmentSubmissions = async (
    assignmentId: number
): Promise<StudentSubmission[]> => {
    const response = await api.get<SubmissionListResponse>(
        `/teacher/submissions/assignment/${assignmentId}`
    );

    return response.data.data;
};

// Get one student submission
export const getSubmissionById = async (
    submissionId: number
): Promise<StudentSubmission> => {
    const response = await api.get<SingleSubmissionResponse>(
        `/teacher/submissions/${submissionId}`
    );

    return response.data.data;
};

// Grade student submission
export const gradeStudentSubmission = async (
    submissionId: number,
    marksObtained: number,
    teacherFeedback: string
) => {
    const response = await api.patch<SingleSubmissionResponse>(
        `/teacher/submissions/${submissionId}/grade`,
        {
            marks_obtained: marksObtained,
            teacher_feedback: teacherFeedback
        }
    );

    return response.data;
};
