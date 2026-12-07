export interface RegisterData {
    fullName: string;
    email: string;
    password: string;
    role: "student" | "teacher" | "admin";
    phone?: string;
    status: string;
}
export interface LoginData {
    email: string;
    password: string;
}