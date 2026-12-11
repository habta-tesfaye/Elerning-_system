
import type { Request, Response } from "express";

import {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateUserStatus,
    deleteUser
} from "./manage_user.service.js";

import type {
    UserRole,
    UserStatus,
    UpdateUserData
} from "./manage_user.service.js";

// ========================================
// HELPER: Validate user ID
// ========================================

function getValidUserId(value: string): number | null {
    const id = Number(value);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return null;
    }

    return id;
}

// ========================================
// HELPER: Handle errors
// ========================================

function handleError(res: Response, error: unknown): void {
    const message = error instanceof Error
        ? error.message
        : "An unexpected error occurred";

    let statusCode = 500;

    if (
        message.includes("required") ||
        message.includes("Invalid") ||
        message.includes("Provide") ||
        message.includes("Password must") ||
        message.includes("Cannot") ||
        message.includes("cannot")
    ) {
        statusCode = 400;
    }

    if (message === "User not found") {
        statusCode = 404;
    }

    if (
        message.includes("already exists") ||
        message.includes("Duplicate entry") ||
        message.includes("foreign key") ||
        message.includes("constraint fails")
    ) {
        statusCode = 409;
    }

    console.error("Manage Users error:", error);

    res.status(statusCode).json({
        success: false,
        message
    });
}

// ========================================
// 1. CREATE USER
// POST /api/admin/users
// ========================================

export async function addUser(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const { email, password, role } = req.body as {
            email?: string;
            password?: string;
            role?: UserRole;
        };

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof role !== "string"
        ) {
            res.status(400).json({
                success: false,
                message: "Email, password and role are required"
            });
            return;
        }

        if (!["student", "teacher", "admin"].includes(role)) {
            res.status(400).json({
                success: false,
                message: "Invalid user role"
            });
            return;
        }

        const user = await createUser({
            email,
            password,
            role
        });

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user
        });
    } catch (error) {
        handleError(res, error);
    }
}

// ========================================
// 2. GET ALL USERS
// GET /api/admin/users
// ========================================

export async function getUsers(
    _req: Request,
    res: Response
): Promise<void> {
    try {
        const users = await getAllUsers();

        res.status(200).json({
            success: true,
            message: "Users retrieved successfully",
            total: users.length,
            data: users
        });
    } catch (error) {
        handleError(res, error);
    }
}

// ========================================
// 3. GET ONE USER
// GET /api/admin/users/:id
// ========================================

export async function getUser(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const userId = getValidUserId(
            String(req.params.id ?? "")
        );

        if (userId === null) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
            return;
        }

        const user = await getUserById(userId);

        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "User retrieved successfully",
            data: user
        });
    } catch (error) {
        handleError(res, error);
    }
}

// ========================================
// 4. UPDATE USER
// PUT /api/admin/users/:id
// ========================================

export async function editUser(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const userId = getValidUserId(
            String(req.params.id ?? "")
        );

        if (userId === null) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
            return;
        }

        const { email, role } = req.body as {
            email?: unknown;
            role?: unknown;
        };

        const updateData: UpdateUserData = {};

        if (email !== undefined) {
            if (typeof email !== "string") {
                res.status(400).json({
                    success: false,
                    message: "Email must be a string"
                });
                return;
            }

            updateData.email = email;
        }

        if (role !== undefined) {
            if (
                typeof role !== "string" ||
                !["student", "teacher", "admin"].includes(role)
            ) {
                res.status(400).json({
                    success: false,
                    message: "Invalid user role"
                });
                return;
            }

            updateData.role = role as UserRole;
        }

        if (Object.keys(updateData).length === 0) {
            res.status(400).json({
                success: false,
                message: "Provide email or role to update"
            });
            return;
        }

        const updatedUser = await updateUser(
            userId,
            updateData
        );

        if (!updatedUser) {
            res.status(404).json({
                success: false,
                message: "User not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: updatedUser
        });
    } catch (error) {
        handleError(res, error);
    }
}

// ========================================
// 5. CHANGE USER STATUS
// PATCH /api/admin/users/:id/status
// ========================================

export async function changeUserStatus(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const userId = getValidUserId(
            String(req.params.id ?? "")
        );

        if (userId === null) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
            return;
        }

        const { status } = req.body as {
            status?: unknown;
        };

        if (
            typeof status !== "string" ||
            !["active", "inactive", "suspended"].includes(status)
        ) {
            res.status(400).json({
                success: false,
                message: "Status must be active, inactive or suspended"
            });
            return;
        }

        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required"
            });
            return;
        }

        const user = await updateUserStatus(
            userId,
            status as UserStatus,
            req.user.userId
        );

        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "User status updated successfully",
            data: user
        });
    } catch (error) {
        handleError(res, error);
    }
}

// ========================================
// 6. DELETE USER
// DELETE /api/admin/users/:id
// ========================================

export async function removeUser(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const userId = getValidUserId(
            String(req.params.id ?? "")
        );

        if (userId === null) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
            return;
        }

        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required"
            });
            return;
        }

        const deleted = await deleteUser(
            userId,
            req.user.userId
        );

        if (!deleted) {
            res.status(404).json({
                success: false,
                message: "User was not deleted"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });
    } catch (error) {
        handleError(res, error);
    }
}
