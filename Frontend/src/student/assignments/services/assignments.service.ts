
import api from "../../../services/api";

export interface StudentAssignment {
    assignment_id: number;
    course_id: number;
    title: string;
    description: string | null;
    instructions: string | null;
    total_marks: number;
    due_date: string | null;
    assignment_status: string;

    course_code?: string;
    course_title?: string;

    submission_id?: number | null;
    answer_text?: string | null;
    file_url?: string | null;
    submitted_at?: string | null;
    marks_obtained?: number | null;
    teacher_feedback?: string | null;
    submission_status?: string | null;
}

export interface AssignmentSubmission {
    submission_text: string;
    submission_file?: string | null;
}

// Get all assignments belonging to enrolled courses.
export const getStudentAssignments = async (): Promise<StudentAssignment[]> => {
    const response = await api.get("/student/assignments");

    if (!Array.isArray(response.data?.data)) {
        throw new Error("Invalid assignments response from server.");
    }

    return response.data.data;
};

// Get one assignment by ID.
export const getStudentAssignmentById = async (
    assignmentId: number
): Promise<StudentAssignment> => {
    if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
        throw new Error("Invalid assignment ID.");
    }

    const response = await api.get(
        `/student/assignments/${assignmentId}`
    );

    if (!response.data?.data) {
        throw new Error("Assignment not found.");
    }

    return response.data.data;
};

// Submit an assignment.
export const submitStudentAssignment = async (
    assignmentId: number,
    submission: AssignmentSubmission
) => {
    if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
        throw new Error("Invalid assignment ID.");
    }

    if (!submission.submission_text?.trim() && !submission.submission_file) {
        throw new Error("Please enter your answer or attach a file.");
    }

    const response = await api.post(
        `/student/assignments/${assignmentId}/submit`,
        submission
    );

    return response.data;
};
