
import api from "../../../services/api";

// User information
export interface AdminUser {
    user_id: number;
    email: string;
    role: "student" | "teacher" | "admin";
    status: "active" | "inactive" | "suspended";
    created_at: string;
    updated_at: string;
}

// Backend response
export interface UsersResponse {
    success: boolean;
    message: string;
    total: number;
    data: AdminUser[];
}

// Get all users
export const getAdminUsers = async (): Promise<UsersResponse> => {
    const response = await api.get<UsersResponse>("/admin/users");
    return response.data;
};

// Get one user
export const getAdminUserById = async (
    userId: number
): Promise<AdminUser> => {
    const response = await api.get<{
        success: boolean;
        message: string;
        data: AdminUser;
    }>(`/admin/users/${userId}`);

    return response.data.data;
};

// Delete user
export const deleteAdminUser = async (
    userId: number
): Promise<void> => {
    await api.delete(`/admin/users/${userId}`);
};

// Information required to create a new user
export interface CreateUserData {
    email: string;
    password: string;
    role: "student" | "teacher" | "admin";
}

// Create a new user
export const createAdminUser = async (
    userData: CreateUserData
): Promise<void> => {

    await api.post("/admin/users", userData);

};
export interface UpdateUserData {
    email: string;
    role: "student" | "teacher" | "admin";
    status: "active" | "inactive" | "suspended";
}

export const updateAdminUser = async (
    userId: number,
    userData: UpdateUserData
): Promise<void> => {
    await api.put(`/admin/users/${userId}`, userData);
};