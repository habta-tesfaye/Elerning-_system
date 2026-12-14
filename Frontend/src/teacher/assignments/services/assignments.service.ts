
import api from "../../../services/api";

// Assignment data returned by the backend
export interface TeacherAssignment {
    assignment_id: number;
    course_id: number;
    teacher_id: number;
    title: string;
    description: string | null;
    instructions: string | null;
    attachment_url: string | null;
    total_marks: number;
    due_date: string | null;
    status: "draft" | "published" | "closed";
    created_at?: string;
    updated_at?: string;
}

// Data sent when creating or updating an assignment
export interface AssignmentInput {
    course_id: number;
    title: string;
    description?: string | null;
    instructions?: string | null;
    attachment_url?: string;
    total_marks: number;
    due_date?: string | null;
}

// Backend response structure
interface AssignmentResponse {
    success: boolean;
    message?: string;
    total?: number;
    data: TeacherAssignment[];
}

interface SingleAssignmentResponse {
    success: boolean;
    message?: string;
    data: TeacherAssignment;
}

// Get all teacher assignments
export const getTeacherAssignments = async (): Promise<TeacherAssignment[]> => {
    const response = await api.get<AssignmentResponse>(
        "/teacher/assignments"
    );

    return response.data.data;
};

// Get one assignment
export const getTeacherAssignmentById = async (
    assignmentId: number
): Promise<TeacherAssignment> => {
    const response = await api.get<SingleAssignmentResponse>(
        `/teacher/assignments/${assignmentId}`
    );

    return response.data.data;
};

// Create assignment
export const createTeacherAssignment = async (
    assignmentData: AssignmentInput
) => {
    const response = await api.post<SingleAssignmentResponse>(
        "/teacher/assignments",
        assignmentData
    );

    return response.data;
};

// Update assignment
export const updateTeacherAssignment = async (
    assignmentId: number,
    assignmentData: AssignmentInput
) => {
    const response = await api.put<SingleAssignmentResponse>(
        `/teacher/assignments/${assignmentId}`,
        assignmentData
    );

    return response.data;
};

// Change assignment status
export const updateTeacherAssignmentStatus = async (
    assignmentId: number,
    status: "draft" | "published" | "closed"
) => {
    const response = await api.patch<SingleAssignmentResponse>(
        `/teacher/assignments/${assignmentId}/status`,
        { status }
    );

    return response.data;
};

// Delete assignment
export const deleteTeacherAssignment = async (
    assignmentId: number
) => {
    const response = await api.delete(
        `/teacher/assignments/${assignmentId}`
    );

    return response.data;
};
