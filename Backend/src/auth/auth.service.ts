
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";
import env from "../config/env.js";
import type { RegisterData, LoginData } from "./auth.types.js";

export async function registerUser(data: RegisterData) {
    // 1. Check whether email already exists
    const [existingUsers] = await pool.execute(
        "SELECT user_id FROM users WHERE email = ?",
        [data.email]
    );

    if ((existingUsers as any[]).length > 0) {
        throw new Error("Email already registered");
    }

    // 2. Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 3. Save user in MySQL
    await pool.execute(
        "INSERT INTO users (email, password, role) VALUES (?, ?, ?)",
        [data.email, hashedPassword, data.role]
    );

    // 4. Return response
    return {
        message: "User registered successfully",
        user: {
            email: data.email,
            role: data.role
        }
    };
}

export async function loginUser(data: LoginData) {
    // 1. Find user by email
    const [rows] = await pool.execute(
        "SELECT user_id, email, password, role, status FROM users WHERE email = ?",
        [data.email]
    );

    // 2. Convert database rows into a user array
    const users = rows as {
        user_id: number;
        email: string;
        password: string;
        role: "student" | "teacher" | "admin";
        status: "active" | "inactive" | "suspended";
    }[];

    // 3. Check whether user exists
    if (users.length === 0) {
        throw new Error("Invalid email or password");
    }

    // 4. Get the first user from the array
    const user = users[0];

    if (!user) {
        throw new Error("Invalid email or password");
    }

    // 5. Check account status
    if (user.status !== "active") {
        throw new Error("Your account is not active");
    }

    // 6. Compare entered password with hashed password
    const passwordMatch = await bcrypt.compare(
        data.password,
        user.password
    );

    if (!passwordMatch) {
        throw new Error("Invalid email or password");
    }

    // 7. Generate JWT token
    const token = jwt.sign(
        {
            userId: user.user_id,
            email: user.email,
            role: user.role
        },
        env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    // 8. Return login result
    return {
        message: "Login successful",
        token,
        user: {
            userId: user.user_id,
            email: user.email,
            role: user.role
        }
    };
}
