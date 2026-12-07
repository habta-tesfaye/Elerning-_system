export interface RegisterData {
    fullName: string;
    email: string;
    password: string;
    role: "student"  |"teacher" | "admin"
}
export interface LoginData {
    email: string;
    password: string;
}
export interface AuthResponse {
    message: string;
    token: string;
    user: {
        userId: number;
        email: string;
        role: "student" | "teacher" | "admin";
    };
}