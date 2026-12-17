
import api from "../../../services/api";

// Certificate information returned by the backend
export interface StudentCertificate {
    certificate_id: number;
    student_id: number;
    course_id: number;

    // Student information
    student_name: string;
    student_email: string;

    // Certificate information
    certificate_code: string;
    issue_date: string;
    certificate_url: string | null;
    status: "issued" | "revoked";
    created_at: string;

    // Course information
    course_code: string;
    course_title: string;
    credit_hours: number;

    // Student achievement and marks
    total_marks: number | string | null;
    marks_obtained: number | string | null;
    achievement_percentage: number | string | null;
}

// API response for certificate lists
interface CertificatesApiResponse {
    success: boolean;
    message: string;
    data: StudentCertificate[];
}

// API response for one certificate
interface CertificateApiResponse {
    success: boolean;
    message: string;
    data: StudentCertificate;
}

// Get all certificates belonging to the logged-in student
export const getStudentCertificates = async (): Promise<
    StudentCertificate[]
> => {
    const response = await api.get<CertificatesApiResponse>(
        "/student/certificates"
    );

    return response.data.data;
};

// Get one certificate by certificate ID
export const getStudentCertificateById = async (
    certificateId: number
): Promise<StudentCertificate> => {
    const response = await api.get<CertificateApiResponse>(
        `/student/certificates/${certificateId}`
    );

    return response.data.data;
};

// Get certificates belonging to a particular course
export const getStudentCertificatesByCourse = async (
    courseId: number
): Promise<StudentCertificate[]> => {
    const response = await api.get<CertificatesApiResponse>(
        `/student/certificates/course/${courseId}`
    );

    return response.data.data;
};
