
import { Router } from "express";
import { body } from "express-validator";

import {
    registerController,
    loginController
} from "./auth.controller.js";

import { validateRequest } from "../middleware/validate.middleware.js";

const router = Router();

// ======================================
// REGISTER VALIDATION
// ======================================

const registerValidation = [
    // Full name validation
    body("fullName")
        .trim()
        .notEmpty()
        .withMessage("Full name is required")
        .isLength({ min: 3 })
        .withMessage("Full name must contain at least 3 characters"),

    // Email validation
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Please enter a valid email address"),

    // Password validation
    body("password")
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 8 })
        .withMessage("Password must contain at least 8 characters"),

    // Optional phone validation
    body("phone")
        .optional()
        .matches(/^\d{10}$/)
        .withMessage("Phone number must be 10 digits"),

    // Role validation
    body("role")
        .optional()
        .isIn(["student", "teacher", "admin"])
        .withMessage("Invalid user role")
];

// ======================================
// LOGIN VALIDATION
// ======================================

const loginValidation = [
    // Email validation
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Please enter a valid email address"),

    // Password validation
    body("password")
        .notEmpty()
        .withMessage("Password is required")
];

// ======================================
// REGISTER ROUTE
// ======================================

router.post(
    "/register",
    registerValidation,
    validateRequest,
    registerController
);

// ======================================
// LOGIN ROUTE
// ======================================

router.post(
    "/login",
    loginValidation,
    validateRequest,
    loginController
);

export default router;
