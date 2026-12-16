
import axios from "axios";

const API_URL = "http://localhost:5000/api/student";

// Get the logged-in student's authentication token.
const getAuthHeaders = () => {
    const token = localStorage.getItem("elearning_token");

    if (!token) {
        throw new Error("Please log in before managing your courses.");
    }

    return {
        Authorization: `Bearer ${token}`,
    };
};

// Enrollment response from the backend.
export interface EnrollmentResponse {
    success: boolean;
    message: string;
}

// Course information returned by the backend.
export interface Course {
    course_id: number;
    course_code: string;
    course_title: string;
    description: string | null;
    category: string | null;
    credit_hours: number;
    course_image: string | null;
    course_status: string;

    // 0 = not enrolled, 1 = already enrolled
    is_enrolled: number;

    enrollment_status: string | null;

    teacher_id: number | null;
    teacher_email: string | null;
    teacher_first_name: string | null;
    teacher_middle_name: string | null;
    teacher_last_name: string | null;
}

// Enroll the logged-in student in a course.
// Backend: POST /api/student/enrollment/:courseId
export const enrollStudent = async (
    courseId: number
): Promise<EnrollmentResponse> => {
    if (!Number.isInteger(courseId) || courseId <= 0) {
        throw new Error("Invalid course ID.");
    }

    const response = await axios.post<EnrollmentResponse>(
        `${API_URL}/enrollment/${courseId}`,
        {},
        {
            headers: getAuthHeaders(),
        }
    );

    return response.data;
};

// Unenroll the logged-in student from a course.
// Backend: DELETE /api/student/enrollment/:courseId
export const unenrollStudent = async (
    courseId: number
): Promise<EnrollmentResponse> => {
    if (!Number.isInteger(courseId) || courseId <= 0) {
        throw new Error("Invalid course ID.");
    }

    const response = await axios.delete<EnrollmentResponse>(
        `${API_URL}/enrollment/${courseId}`,
        {
            headers: getAuthHeaders(),
        }
    );

    return response.data;
};

// Get courses already enrolled by the logged-in student.
// Backend: GET /api/student/courses
export const getMyCourses = async (): Promise<Course[]> => {
    const response = await axios.get(
        `${API_URL}/courses`,
        {
            headers: getAuthHeaders(),
        }
    );

    const data = response.data.data;

    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.courses)) {
        return data.courses;
    }

    return [];
};

// Get all published courses available for enrollment.
// Backend: GET /api/student/courses/available
export const getAvailableCourses = async (): Promise<Course[]> => {
    const response = await axios.get(
        `${API_URL}/courses/available`,
        {
            headers: getAuthHeaders(),
        }
    );

    const data = response.data.data;

    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.courses)) {
        return data.courses;
    }

    return [];
};
