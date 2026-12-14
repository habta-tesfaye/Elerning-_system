
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";
import env from "../config/env.js";
import type { RegisterData, LoginData } from "./auth.types.js";

// =====================================
// REGISTER USER
// =====================================
export async function registerUser(data: RegisterData) {

    // 1. Allow only student and teacher public registration
    if (data.role !== "student" && data.role !== "teacher") {
        throw new Error(
            "Public registration is only available for students and teachers"
        );
    }

    // 2. Select registration setting based on user role
    const settingKey =
        data.role === "student"
            ? "student_registration"
            : "teacher_registration";

    // 3. Read registration setting from MySQL
    const [settingRows] = await pool.execute(
        "SELECT setting_value FROM system_settings WHERE setting_key = ?",
        [settingKey]
    );

    const settings = settingRows as {
        setting_value: string | null;
    }[];

    // 4. Block registration if setting is OFF
    if (settings[0]?.setting_value === "false") {
        throw new Error(
            data.role === "student"
                ? "Student registration is currently disabled"
                : "Teacher registration is currently disabled"
        );
    }

    // 5. Read minimum password length setting
    const [passwordSettingRows] = await pool.execute(
        "SELECT setting_value FROM system_settings WHERE setting_key = ?",
        ["password_min_length"]
    );

    const passwordSettings = passwordSettingRows as {
        setting_value: string | null;
    }[];

    // 6. Get minimum password length (default: 8)
    const minimumPasswordLength = Number(
        passwordSettings[0]?.setting_value ?? "8"
    );

    // 7. Validate minimum password setting
    if (
        !Number.isInteger(minimumPasswordLength) ||
        minimumPasswordLength < 1
    ) {
        throw new Error("Invalid minimum password length setting");
    }

    // 8. Check password length
    if (data.password.length < minimumPasswordLength) {
        throw new Error(
            `Password must contain at least ${minimumPasswordLength} characters`
        );
    }

    // 9. Read strong password setting
    const [strongPasswordRows] = await pool.execute(
        "SELECT setting_value FROM system_settings WHERE setting_key = ?",
        ["strong_password"]
    );

    const strongPasswordSettings = strongPasswordRows as {
        setting_value: string | null;
    }[];

    // 10. Check whether strong password is enabled
    const strongPasswordEnabled =
        strongPasswordSettings[0]?.setting_value === "true";

    // 11. Validate password strength
    if (strongPasswordEnabled) {

        const hasUppercase = /[A-Z]/.test(data.password);
        const hasLowercase = /[a-z]/.test(data.password);
        const hasNumber = /[0-9]/.test(data.password);
        const hasSpecialCharacter = /[^A-Za-z0-9]/.test(data.password);

        if (
            !hasUppercase ||
            !hasLowercase ||
            !hasNumber ||
            !hasSpecialCharacter
        ) {
            throw new Error(
                "Password must contain uppercase, lowercase, number, and special character"
            );
        }
    }

    // 12. Check whether email already exists
    const [existingUsers] = await pool.execute(
        "SELECT user_id FROM users WHERE email = ?",
        [data.email]
    );

    const existingUserRows = existingUsers as {
        user_id: number;
    }[];

    if (existingUserRows.length > 0) {
        throw new Error("Email already registered");
    }

    // 13. Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 14. Save user in MySQL
    await pool.execute(
        "INSERT INTO users (email, password, role) VALUES (?, ?, ?)",
        [data.email, hashedPassword, data.role]
    );

    // 15. Return response
    return {
        message: "User registered successfully",
        user: {
            email: data.email,
            role: data.role
        }
    };
}


// =====================================
// LOGIN USER
// =====================================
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

    const user = users[0];

    if (!user) {
        throw new Error("Invalid email or password");
    }

    // 4. Check account status
    if (user.status !== "active") {
        throw new Error("Your account is not active");
    }

    // 5. Read maximum login attempts setting
    const [settingRows] = await pool.execute(
        "SELECT setting_value FROM system_settings WHERE setting_key = ?",
        ["max_login_attempts"]
    );

    const settings = settingRows as {
        setting_value: string | null;
    }[];

    // 6. Get maximum attempts (default: 5)
    const maxLoginAttempts = Number(
        settings[0]?.setting_value ?? "5"
    );

    if (
        !Number.isInteger(maxLoginAttempts) ||
        maxLoginAttempts < 1
    ) {
        throw new Error("Invalid maximum login attempts setting");
    }

    // 7. Check whether account lockout is enabled
    const [lockSettingRows] = await pool.execute(
        "SELECT setting_value FROM system_settings WHERE setting_key = ?",
        ["account_lockout"]
    );

    const lockSettings = lockSettingRows as {
        setting_value: string | null;
    }[];

    const accountLockoutEnabled =
        lockSettings[0]?.setting_value === "true";

    // 8. Get existing failed login attempts
    const [attemptRows] = await pool.execute(
        "SELECT failed_attempts, locked_until FROM login_attempts WHERE user_id = ?",
        [user.user_id]
    );

    const attempts = attemptRows as {
        failed_attempts: number;
        locked_until: Date | null;
    }[];

    let currentAttempt = attempts[0];

    // 9. Check whether account is currently locked
    if (
        accountLockoutEnabled &&
        currentAttempt?.locked_until
    ) {

        const lockExpiration = new Date(
            currentAttempt.locked_until
        ).getTime();

        if (lockExpiration > Date.now()) {

            throw new Error(
                "Account temporarily locked. Please try again later."
            );

        } else {

            // 10. Lock has expired: reset failed attempts
            await pool.execute(
                `UPDATE login_attempts
                 SET failed_attempts = 0,
                     locked_until = NULL
                 WHERE user_id = ?`,
                [user.user_id]
            );

            // Reset local attempt information
            currentAttempt = {
                failed_attempts: 0,
                locked_until: null
            };
        }
    }

    // 11. Compare entered password with hashed password
    const passwordMatch = await bcrypt.compare(
        data.password,
        user.password
    );

    // 12. Record incorrect password
    if (!passwordMatch) {

        if (accountLockoutEnabled) {

            const failedAttempts =
                (currentAttempt?.failed_attempts ?? 0) + 1;

            if (failedAttempts >= maxLoginAttempts) {

                // Lock account for 15 minutes
                await pool.execute(
                    `INSERT INTO login_attempts
                    (user_id, failed_attempts, locked_until, last_failed_at)
                    VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE), NOW())
                    ON DUPLICATE KEY UPDATE
                    failed_attempts = VALUES(failed_attempts),
                    locked_until = VALUES(locked_until),
                    last_failed_at = NOW()`,
                    [user.user_id, failedAttempts]
                );

                throw new Error(
                    "Account temporarily locked. Please try again later."
                );
            }

            await pool.execute(
                `INSERT INTO login_attempts
                (user_id, failed_attempts, last_failed_at)
                VALUES (?, ?, NOW())
                ON DUPLICATE KEY UPDATE
                failed_attempts = VALUES(failed_attempts),
                last_failed_at = NOW()`,
                [user.user_id, failedAttempts]
            );
        }

        throw new Error("Invalid email or password");
    }

    // 13. Reset failed attempts after successful login
    await pool.execute(
        "DELETE FROM login_attempts WHERE user_id = ?",
        [user.user_id]
    );

    // 14. Read session timeout setting
    const [sessionSettingRows] = await pool.execute(
        "SELECT setting_value FROM system_settings WHERE setting_key = ?",
        ["session_timeout"]
    );

    const sessionSettings = sessionSettingRows as {
        setting_value: string | null;
    }[];

    // 15. Get session timeout in minutes (default: 30)
    const sessionTimeout = Number(
        sessionSettings[0]?.setting_value ?? "30"
    );

    // 16. Validate session timeout
    if (
        !Number.isInteger(sessionTimeout) ||
        sessionTimeout < 1
    ) {
        throw new Error("Invalid session timeout setting");
    }

    // 17. Generate JWT token using session timeout
    const token = jwt.sign(
        {
            userId: user.user_id,
            email: user.email,
            role: user.role
        },
        env.JWT_SECRET,
        { expiresIn: `${sessionTimeout}m` }
    );

    // 18. Return login result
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
