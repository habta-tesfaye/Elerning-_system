
import type { Request, Response } from "express";

import {
    validateRegisterData,
    validateLoginData
} from "./auth.validation.js";

import {
    registerUser,
    loginUser
} from "./auth.service.js";


// REGISTER CONTROLLER
export async function registerController(
    req: Request,
    res: Response
) {
    try {
        // 1. Receive registration data
        const data = req.body;

        // 2. Validate registration data
        const errorMessage = validateRegisterData(data);

        if (errorMessage) {
            res.status(400).json({
                message: errorMessage
            });
            return;
        }

        // 3. Call registration service
        const result = await registerUser(data);

        // 4. Send successful response
        res.status(201).json(result);

    } catch (error) {
        console.error("Registration failed:", error);

        if (error instanceof Error) {

            // Email already exists
            if (error.message === "Email already registered") {
                res.status(409).json({
                    message: error.message
                });
                return;
            }

            // Registration settings or role restriction
            if (
                error.message === "Student registration is currently disabled" ||
                error.message === "Teacher registration is currently disabled" ||
                error.message === "Public registration is only available for students and teachers"
            ) {
                res.status(403).json({
                    message: error.message
                });
                return;
            }
            if (
    error.message ===
    "Password must contain uppercase, lowercase, number, and special character"
) {
    res.status(400).json({
        message: error.message
    });
    return;
}

            // Password minimum length validation
            if (
                error.message.startsWith("Password must contain at least") ||
                error.message === "Invalid minimum password length setting"
            ) {
                res.status(400).json({
                    message: error.message
                });
                return;
            }
        }

        // Other server errors
        res.status(500).json({
            message: "Registration failed"
        });
    }
}


// LOGIN CONTROLLER
export async function loginController(
    req: Request,
    res: Response
) {
    try {
        // 1. Receive login data
        const data = req.body;

        // 2. Validate login data
        const errorMessage = validateLoginData(data);

        if (errorMessage) {
            res.status(400).json({
                message: errorMessage
            });
            return;
        }

        // 3. Call login service
        const result = await loginUser(data);

        // 4. Send successful response
        res.status(200).json(result);

    } catch (error) {
        console.error("Login failed:", error);

        if (error instanceof Error) {

            // Invalid email or password
            if (error.message === "Invalid email or password") {
                res.status(401).json({
                    message: error.message
                });
                return;
            }

             // Handle temporarily locked account
if (
    error.message ===
    "Account temporarily locked. Please try again later."
) {
    res.status(423).json({
        message: error.message
    });
    return;
}
            // Account is inactive or suspended
            if (error.message === "Your account is not active") {
                res.status(401).json({
                    message: error.message
                });
                return;
            }
        }

        // Other server errors
        res.status(500).json({
            message: "Login failed"
        });
    }
}
