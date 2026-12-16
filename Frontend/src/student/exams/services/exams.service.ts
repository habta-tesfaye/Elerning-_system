
import api from "../../../services/api";

// ===============================
// EXAM QUESTION INTERFACE
// ===============================

export interface StudentExamQuestion {
    question_id: number;
    question_text: string;
    question_type:
        | "multiple_choice"
        | "true_false"
        | "short_answer"
        | "essay";
    options: string[] | Record<string, string> | null;
    marks: number;
    question_order: number;
}

// ===============================
// EXAM INTERFACE
// ===============================

export interface StudentExam {
    exam_id: number;
    course_id: number;
    exam_title: string;
    description: string | null;
    total_marks: number;
    duration_minutes: number;
    start_time: string | null;
    end_time: string | null;
    status: "draft" | "published" | "closed";
    exam_type: "online" | "pdf";
    exam_file_url: string | null;
    course_code: string | null;
    course_title: string | null;
}

export interface StudentExamDetails extends StudentExam {
    questions: StudentExamQuestion[];
}

// ===============================
// EXAM START RESPONSE
// ===============================

export interface StartExamResponse {
    attemptId: number;
    attemptNumber: number;
    durationMinutes: number;
    resumed: boolean;
}

// ===============================
// EXAM ANSWERS
// ===============================

export interface ExamAnswers {
    [questionId: string]: string;
}

// ===============================
// EXAM SUBMISSION RESPONSE
// ===============================

export interface SubmitExamResponse {
    attemptId: number;
    objectiveMarks: number;
    requiresManualGrading: boolean;
    timeExpired: boolean;
    scheduleExpired: boolean;
    status: string;
}

// ===============================
// STUDENT EXAM ATTEMPT
// ===============================

export interface StudentExamAttempt {
    attempt_id: number;
    exam_id: number;
    student_id: number;
    attempt_number: number;
    answers: ExamAnswers | null;
    marks_obtained: number | null;
    started_at: string;
    submitted_at: string | null;
    status: "in_progress" | "submitted" | "graded";
}

// ===============================
// API RESPONSE INTERFACES
// ===============================

interface ApiResponse<T> {
    success?: boolean;
    message?: string;
    data?: T;
}

interface ExamApiRecord {
    exam_id: number | string;
    course_id: number | string;
    exam_title: string;
    description?: string | null;
    total_marks?: number | string;
    duration_minutes?: number | string;
    start_time?: string | null;
    end_time?: string | null;
    status?: string;
    exam_status?: string;
    exam_type?: string;
    exam_file_url?: string | null;
    pdf_file_url?: string | null;
    file_url?: string | null;
    course_code?: string | null;
    course_title?: string | null;
    questions?: StudentExamQuestion[];
}

interface ExamListData {
    exams?: ExamApiRecord[];
}

// ===============================
// ERROR HANDLING
// ===============================

const getErrorMessage = (error: unknown): string => {
    if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
    ) {
        const response = (
            error as {
                response?: {
                    data?: {
                        message?: string;
                        error?: string;
                    };
                };
            }
        ).response;

        return (
            response?.data?.message ||
            response?.data?.error ||
            "The server could not complete your request."
        );
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "An unexpected error occurred.";
};

// ===============================
// NORMALIZE EXAM DATA
// ===============================

const normalizeExam = (
    exam: ExamApiRecord
): StudentExam => {
    const status = (
        exam.exam_status ??
        exam.status ??
        "draft"
    ).toLowerCase();

    const examType = (
        exam.exam_type ?? "online"
    ).toLowerCase();

    return {
        exam_id: Number(exam.exam_id),
        course_id: Number(exam.course_id),

        exam_title: exam.exam_title,
        description: exam.description ?? null,

        total_marks: Number(exam.total_marks ?? 0),
        duration_minutes: Number(exam.duration_minutes ?? 0),

        start_time: exam.start_time ?? null,
        end_time: exam.end_time ?? null,

        status:
            status === "published" || status === "closed"
                ? status
                : "draft",

        exam_type: examType === "pdf" ? "pdf" : "online",

        exam_file_url:
            exam.exam_file_url ??
            exam.pdf_file_url ??
            exam.file_url ??
            null,

        course_code: exam.course_code ?? null,
        course_title: exam.course_title ?? null
    };
};

// ===============================
// GET ALL STUDENT EXAMS
// ===============================

export const getStudentExams = async (): Promise<StudentExam[]> => {
    try {
        const response = await api.get<
            ApiResponse<ExamApiRecord[] | ExamListData>
        >("/student/exams");

        const result = response.data?.data;

        const examList: ExamApiRecord[] = Array.isArray(result)
            ? result
            : result &&
                "exams" in result &&
                Array.isArray(result.exams)
                ? result.exams
                : [];

        return examList
            .map(normalizeExam)
            .filter(
                (exam) =>
                    Number.isInteger(exam.exam_id) &&
                    exam.exam_id > 0 &&
                    exam.status === "published"
            );

    } catch (error: unknown) {
        console.error("Get student exams error:", error);
        throw new Error(getErrorMessage(error));
    }
};

// ===============================
// GET EXAM BY ID
// ===============================

export const getStudentExamById = async (
    examId: number
): Promise<StudentExamDetails> => {
    try {
        if (!Number.isInteger(examId) || examId <= 0) {
            throw new Error("Invalid exam ID.");
        }

        const response = await api.get<
            ApiResponse<ExamApiRecord>
        >(`/student/exams/${examId}`);

        const exam = response.data?.data;

        if (!exam) {
            throw new Error("The examination was not found.");
        }

        return {
            ...normalizeExam(exam),

            questions: Array.isArray(exam.questions)
                ? exam.questions
                : []
        };

    } catch (error: unknown) {
        console.error("Get student exam details error:", error);
        throw new Error(getErrorMessage(error));
    }
};

// ===============================
// GET PDF EXAM URL
// ===============================

export const getStudentExamPdfUrl = (
    exam: StudentExam
): string => {
    if (exam.exam_type !== "pdf") {
        throw new Error("This is not a PDF examination.");
    }

    if (!exam.exam_file_url) {
        throw new Error("The teacher has not uploaded the exam PDF.");
    }

    if (/^https?:\/\//i.test(exam.exam_file_url)) {
        return exam.exam_file_url;
    }

    const baseUrl =
        api.defaults.baseURL || "http://localhost:5000/api";

    const serverUrl = baseUrl.replace(/\/api\/?$/, "");

    return `${serverUrl}${exam.exam_file_url.startsWith("/") ? "" : "/"}${exam.exam_file_url}`;
};

// ===============================
// START ONLINE EXAM
// ===============================

export const startStudentExam = async (
    examId: number
): Promise<StartExamResponse> => {
    try {
        if (!Number.isInteger(examId) || examId <= 0) {
            throw new Error("Invalid exam ID.");
        }

        const response = await api.post<
            ApiResponse<StartExamResponse>
        >(`/student/exams/${examId}/start`);

        const data = response.data?.data;

        if (!data) {
            throw new Error(
                response.data?.message ||
                "The server did not return an exam attempt."
            );
        }

        return data;

    } catch (error: unknown) {
        console.error("Start student exam error:", error);
        throw new Error(getErrorMessage(error));
    }
};

// ===============================
// SUBMIT ONLINE EXAM
// ===============================

export const submitStudentExam = async (
    attemptId: number,
    answers: ExamAnswers
): Promise<SubmitExamResponse> => {
    try {
        if (!Number.isInteger(attemptId) || attemptId <= 0) {
            throw new Error("Invalid exam attempt ID.");
        }

        if (
            !answers ||
            typeof answers !== "object" ||
            Array.isArray(answers)
        ) {
            throw new Error("Please provide valid exam answers.");
        }

        const response = await api.post<
            ApiResponse<SubmitExamResponse>
        >(
            `/student/exams/attempts/${attemptId}/submit`,
            { answers }
        );

        const data = response.data?.data;

        if (!data) {
            throw new Error(
                response.data?.message ||
                "The exam submission was not completed."
            );
        }

        return data;

    } catch (error: unknown) {
        console.error("Submit student exam error:", error);
        throw new Error(getErrorMessage(error));
    }
};

// ===============================
// GET EXAM ATTEMPT
// ===============================

export const getStudentExamAttempt = async (
    attemptId: number
): Promise<StudentExamAttempt> => {
    try {
        if (!Number.isInteger(attemptId) || attemptId <= 0) {
            throw new Error("Invalid exam attempt ID.");
        }

        const response = await api.get<
            ApiResponse<StudentExamAttempt>
        >(`/student/exams/attempts/${attemptId}`);

        const data = response.data?.data;

        if (!data) {
            throw new Error("The exam attempt could not be found.");
        }

        return data;

    } catch (error: unknown) {
        console.error("Get exam attempt error:", error);
        throw new Error(getErrorMessage(error));
    }
};
