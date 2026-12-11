
import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import bcrypt from "bcrypt";

// ========================================
// 1. TYPES AND INTERFACES
// ========================================

export type UserRole = "student" | "teacher" | "admin";

export type UserStatus = "active" | "inactive" | "suspended";

export interface ManagedUser extends RowDataPacket {
    user_id: number;
    email: string;
    role: UserRole;
    status: UserStatus;
    created_at: Date;
    updated_at: Date;
}

export interface UpdateUserData {
    email?: string;
    role?: UserRole;
}

export interface CreateUserData {
    email: string;
    password: string;
    role: UserRole;
}

// ========================================
// 2. VALIDATION CONSTANTS
// ========================================

const validRoles: UserRole[] = [
    "student",
    "teacher",
    "admin"
];

const validStatuses: UserStatus[] = [
    "active",
    "inactive",
    "suspended"
];

function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ========================================
// 3. CREATE USER
// ========================================

export async function createUser(
    data: CreateUserData
): Promise<ManagedUser> {

    if (
        !data ||
        typeof data.email !== "string" ||
        typeof data.password !== "string" ||
        typeof data.role !== "string"
    ) {
        throw new Error("Invalid user data");
    }

    const email = data.email.trim().toLowerCase();

    if (!isValidEmail(email)) {
        throw new Error("A valid email address is required");
    }

    if (data.password.length < 8) {
        throw new Error("Password must contain at least 8 characters");
    }

    if (!validRoles.includes(data.role)) {
        throw new Error("Invalid user role");
    }

    // Check whether email already exists
    const [existingUsers] = await pool.execute<RowDataPacket[]>(
        "SELECT user_id FROM users WHERE email = ?",
        [email]
    );

    if (existingUsers.length > 0) {
        throw new Error("Email already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Insert user
    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO users (email, password, role, status)
         VALUES (?, ?, ?, 'active')`,
        [email, hashedPassword, data.role]
    );

    const newUser = await getUserById(result.insertId);

    if (!newUser) {
        throw new Error("User was created but could not be retrieved");
    }

    return newUser;
}

// ========================================
// 4. GET ALL USERS
// ========================================

export async function getAllUsers(): Promise<ManagedUser[]> {

    const [users] = await pool.query<ManagedUser[]>(`
        SELECT
            user_id,
            email,
            role,
            status,
            created_at,
            updated_at
        FROM users
        ORDER BY created_at DESC
    `);

    return users;
}

// ========================================
// 5. GET USER BY ID
// ========================================

export async function getUserById(
    userId: number
): Promise<ManagedUser | null> {

    const [users] = await pool.execute<ManagedUser[]>(
        `SELECT
            user_id,
            email,
            role,
            status,
            created_at,
            updated_at
         FROM users
         WHERE user_id = ?`,
        [userId]
    );

    return users[0] ?? null;
}

// ========================================
// 6. UPDATE USER
// ========================================

export async function updateUser(
    userId: number,
    data: UpdateUserData
): Promise<ManagedUser | null> {

    if (!data || typeof data !== "object") {
        throw new Error("Invalid update data");
    }

    if (data.email === undefined && data.role === undefined) {
        throw new Error("Provide an email or role to update");
    }

    let email = data.email;

    if (email !== undefined) {

        if (typeof email !== "string") {
            throw new Error("Invalid email");
        }

        email = email.trim().toLowerCase();

        if (!isValidEmail(email)) {
            throw new Error("A valid email address is required");
        }
    }

    if (data.role !== undefined && !validRoles.includes(data.role)) {
        throw new Error("Invalid user role");
    }

    const connection = await pool.getConnection();

    try {

        await connection.beginTransaction();

        const [existingRows] = await connection.execute<ManagedUser[]>(
            `SELECT
                user_id,
                email,
                role,
                status,
                created_at,
                updated_at
             FROM users
             WHERE user_id = ?
             FOR UPDATE`,
            [userId]
        );

        const existing = existingRows[0];

        if (!existing) {
            throw new Error("User not found");
        }

        // Protect the last administrator
        if (
            existing.role === "admin" &&
            data.role !== undefined &&
            data.role !== "admin"
        ) {

            const [adminRows] = await connection.query<RowDataPacket[]>(
                "SELECT COUNT(*) AS total FROM users WHERE role = 'admin'"
            );

            if (Number(adminRows[0]?.total ?? 0) <= 1) {
                throw new Error("Cannot change the role of the last admin");
            }
        }

        await connection.execute(
            `UPDATE users
             SET email = ?, role = ?
             WHERE user_id = ?`,
            [
                email ?? existing.email,
                data.role ?? existing.role,
                userId
            ]
        );

        await connection.commit();

        return await getUserById(userId);

    } catch (error) {

        await connection.rollback();
        throw error;

    } finally {

        connection.release();
    }
}

// ========================================
// 7. UPDATE USER STATUS
// ========================================

export async function updateUserStatus(
    userId: number,
    status: UserStatus,
    currentAdminId: number
): Promise<ManagedUser | null> {

    if (!validStatuses.includes(status)) {
        throw new Error("Invalid account status");
    }

    if (userId === currentAdminId && status !== "active") {
        throw new Error("You cannot deactivate or suspend your own account");
    }

    const connection = await pool.getConnection();

    try {

        await connection.beginTransaction();

        const [users] = await connection.execute<ManagedUser[]>(
            `SELECT
                user_id,
                email,
                role,
                status,
                created_at,
                updated_at
             FROM users
             WHERE user_id = ?
             FOR UPDATE`,
            [userId]
        );

        const user = users[0];

        if (!user) {
            throw new Error("User not found");
        }

        // Protect the last active administrator
        if (user.role === "admin" && status !== "active") {

            const [adminRows] = await connection.query<RowDataPacket[]>(
                `SELECT COUNT(*) AS total
                 FROM users
                 WHERE role = 'admin'
                 AND status = 'active'`
            );

            if (Number(adminRows[0]?.total ?? 0) <= 1) {
                throw new Error(
                    "Cannot deactivate or suspend the last active admin"
                );
            }
        }

        await connection.execute(
            "UPDATE users SET status = ? WHERE user_id = ?",
            [status, userId]
        );

        await connection.commit();

        return await getUserById(userId);

    } catch (error) {

        await connection.rollback();
        throw error;

    } finally {

        connection.release();
    }
}

// ========================================
// 8. DELETE USER
// ========================================

export async function deleteUser(
    userId: number,
    currentAdminId: number
): Promise<boolean> {

    if (userId === currentAdminId) {
        throw new Error("You cannot delete your own account");
    }

    const connection = await pool.getConnection();

    try {

        await connection.beginTransaction();

        const [users] = await connection.execute<ManagedUser[]>(
            `SELECT
                user_id,
                email,
                role,
                status,
                created_at,
                updated_at
             FROM users
             WHERE user_id = ?
             FOR UPDATE`,
            [userId]
        );

        const user = users[0];

        if (!user) {
            throw new Error("User not found");
        }

        // Protect the last administrator
        if (user.role === "admin") {

            const [adminRows] = await connection.query<RowDataPacket[]>(
                "SELECT COUNT(*) AS total FROM users WHERE role = 'admin'"
            );

            if (Number(adminRows[0]?.total ?? 0) <= 1) {
                throw new Error("Cannot delete the last administrator");
            }
        }

        const [result] = await connection.execute<ResultSetHeader>(
            "DELETE FROM users WHERE user_id = ?",
            [userId]
        );

        await connection.commit();

        return result.affectedRows > 0;

    } catch (error) {

        await connection.rollback();
        throw error;

    } finally {

        connection.release();
    }
}
