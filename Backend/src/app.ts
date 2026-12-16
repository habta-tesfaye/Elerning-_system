
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import manageUserRoutes from "./admin/manage_user/manage_user.routes.js";
import authRoutes from "./auth/auth.routes.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import { allowRoles } from "./middleware/role.middleware.js";
import settingsRoutes from "./admin/settings/settings.routes.js";
import adminDashboardRoutes from "./admin/dashboard/dashboard.routes.js";

import teacherDashboardRoutes from "./teachers/dashboard/dashboard.routes.js";
import teacherCoursesRoutes from "./teachers/courses/courses.routes.js";
import teacherAssignmentsRoutes from "./teachers/assignments/assignments.routes.js";
import teacherSubmissionsRoutes from "./teachers/submissions/submissions.routes.js";
import teacherExamsRoutes from "./teachers/exame/exams.routes.js";
import teacherGradesRoutes from "./teachers/manage_grade/grades.routes.js";
import teacherLessonsRoutes from "./teachers/lessons/lessons.routes.js";
import teacherGradebookRoutes from "./teachers/gradebook/gradebook.routes.js";

import studentDashboardRoutes from "./students/dashboard/dashboard.routes.js";
import studentCoursesRoutes from "./students/courses/courses.routes.js";
import studentLessonsRoutes from "./students/lessons/lessons.routes.js";
import studentAssignmentsRoutes from "./students/assignments/assignments.routes.js";
import studentExamsRoutes from "./students/exams/exams.routes.js";
import studentGradesRoutes from "./students/grades/grades.routes.js";
import studentCertificatesRoutes from "./students/certificates/certificates.routes.js";
import studentEnrollmentRoutes from "./students/enrollments/enrollment.routes.js";

import adminCourseRoutes from "./admin/manage_course/manage_course.routes.js";
import uploadRoutes from "./uploads/upload.routes.js";

import { maintenanceMiddleware } from "./middleware/maintenance.middleware.js";

const app = express();

// ======================================
// 1. SECURITY MIDDLEWARE
// ======================================

app.use(helmet());

// ======================================
// 2. REQUEST LOGGING
// ======================================

app.use(morgan("dev"));

// ======================================
// 3. CORS CONFIGURATION
// ======================================

app.use(cors());

// ======================================
// 4. BODY PARSING MIDDLEWARE
// ======================================

app.use(express.json());

// ======================================
// 5. AUTHENTICATION ROUTES
// ======================================

app.use("/api/auth", authRoutes);

// ======================================
// 6. ADMIN ROUTES
// ======================================

// Manage users
app.use("/api/admin/users", manageUserRoutes);

// Manage settings
app.use("/api/admin/settings", settingsRoutes);

// Manage courses
app.use("/api/admin/courses", adminCourseRoutes);

// Admin dashboard
app.use("/api/admin/dashboard", adminDashboardRoutes);

// ======================================
// 7. TEACHER ROUTES
// ======================================

// Teacher dashboard
app.use("/api/teacher/dashboard", teacherDashboardRoutes);

// Teacher courses
app.use("/api/teacher/courses", teacherCoursesRoutes);

// Teacher lessons
app.use("/api/teacher/lessons", teacherLessonsRoutes);

// Teacher assignments
app.use("/api/teacher/assignments", teacherAssignmentsRoutes);

// Teacher submissions
app.use("/api/teacher/submissions", teacherSubmissionsRoutes);

// Teacher exams and questions
app.use("/api/teacher/exams", teacherExamsRoutes);

// Teacher grades
app.use("/api/teacher/grades", teacherGradesRoutes);

// Teacher gradebook
app.use("/api/teacher/gradebook", teacherGradebookRoutes);

// ======================================
// 8. STUDENT ROUTES
// ======================================

// Student dashboard
app.use("/api/student/dashboard", studentDashboardRoutes);

// Student courses
app.use("/api/student/courses", studentCoursesRoutes);

// Student lessons
app.use("/api/student/lessons", studentLessonsRoutes);

// Student assignments
app.use("/api/student/assignments", studentAssignmentsRoutes);

// Student exams
app.use("/api/student/exams", studentExamsRoutes);

// Student grades
app.use("/api/student/grades", studentGradesRoutes);

// Student certificates
app.use("/api/student/certificates", studentCertificatesRoutes);

// Student enrollment
app.use("/api/student/enrollment", studentEnrollmentRoutes);

// ======================================
// 9. FILE UPLOAD ROUTES
// ======================================

app.use("/api/uploads", uploadRoutes);

// ======================================
// 10. MAINTENANCE MIDDLEWARE
// ======================================

app.use(
    "/api",
    authMiddleware,
    maintenanceMiddleware
);

// ======================================
// 11. AUTHENTICATED USER INFORMATION
// ======================================

app.get("/api/auth/me", authMiddleware, (req, res) => {
    res.status(200).json({
        success: true,
        message: "You are authenticated successfully",
        user: req.user
    });
});

// ======================================
// 12. TEACHER DASHBOARD INFORMATION
// ======================================

app.get(
    "/api/teacher/dashboard",
    authMiddleware,
    allowRoles("teacher"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome to Teacher Dashboard",
            user: req.user
        });
    }
);

// ======================================
// 13. STUDENT DASHBOARD INFORMATION
// ======================================

app.get(
    "/api/student/dashboard",
    authMiddleware,
    allowRoles("student"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome to Student Dashboard",
            user: req.user
        });
    }
);

// ======================================
// 14. HOME ROUTE
// ======================================

app.get("/", (req, res) => {
    res.status(200).send(
        "Welcome to E-learning Management System API"
    );
});

export default app;
