
import express from "express";
import authRoutes from "./auth/auth.routes.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import { allowRoles } from "./middleware/role.middleware.js";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// Get logged-in user
app.get("/api/auth/me", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "You are authenticated successfully",
        user: req.user
    });
});

// Admin dashboard
app.get(
    "/api/admin/dashboard",
    authMiddleware,
    allowRoles("admin"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to Admin Dashboard"
        });
    }
);

// Teacher dashboard
app.get(
    "/api/teacher/dashboard",
    authMiddleware,
    allowRoles("teacher"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to Teacher Dashboard"
        });
    }
);

// Student dashboard
app.get(
    "/api/student/dashboard",
    authMiddleware,
    allowRoles("student"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to Student Dashboard",
            user: req.user
        });
    }
);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to E-learning Management System API");
});

export default app;
