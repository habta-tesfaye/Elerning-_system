
import express from "express";
import cors from "cors";
import manageUserRoutes from "./admin/manage_user/manage_user.routes.js";import authRoutes from "./auth/auth.routes.js";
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
import studentDashboardRoutes from "./students/dashboard/dashboard.routes.js";
import studentCoursesRoutes from "./students/courses/courses.routes.js";
import studentLessonsRoutes from "./students/lessons/lessons.routes.js";
import studentAssignmentsRoutes from "./students/assignments/assignments.routes.js";
import studentExamsRoutes from "./students/exams/exams.routes.js";
import studentGradesRoutes from "./students/grades/grades.routes.js";
import studentCertificatesRoutes from "./students/certificates/certificates.routes.js";
import adminCourseRoutes from "./admin/manage_course/manage_course.routes.js";
import uploadRoutes from "./uploads/upload.routes.js";
import studentEnrollmentRoutes from "./students/enrollments/enrollment.routes.js";
import { maintenanceMiddleware } from "./middleware/maintenance.middleware.js";
import teacherLessonsRoutes from "./teachers/lessons/lessons.routes.js";
import teacherGradebookRoutes from "./teachers/gradebook/gradebook.routes.js";
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
//manage user router
app.use("/api/admin/users", manageUserRoutes);
//manage user seeting by admin
app.use("/api/admin/settings", settingsRoutes);
// teacher dashbored
app.use("/api/teacher/dashboard", teacherDashboardRoutes);
//teacher coures management
app.use("/api/teacher/courses", teacherCoursesRoutes);
// assignment management
app.use("/api/teacher/assignments", teacherAssignmentsRoutes);
// submission
app.use("/api/teacher/submissions", teacherSubmissionsRoutes);
// teacher exam manage
app.use("/api/teacher/exams", teacherExamsRoutes);
// teacher manage grade
app.use("/api/teacher/grades", teacherGradesRoutes);
// student dashbored
app.use("/api/student/dashboard", studentDashboardRoutes);
//student coures
app.use("/api/student/courses", studentCoursesRoutes);
// student leassen
app.use("/api/student/lessons", studentLessonsRoutes);
//student assignement
app.use("/api/student/assignments", studentAssignmentsRoutes);
//student exame
app.use("/api/student/exams", studentExamsRoutes);
// student grade
app.use("/api/student/grades", studentGradesRoutes);
// student ceriteficate
app.use("/api/student/certificates", studentCertificatesRoutes);
//manage coures
app.use("/api/admin/courses", adminCourseRoutes);

//uplode
app.use("/api/uploads", uploadRoutes);
// student enrollemt
app.use("/api/student/enrollment", studentEnrollmentRoutes);
// maintenace middel weare
app.use(
    "/api",
    authMiddleware,
    maintenanceMiddleware
);
// Teacher lesson management
app.use("/api/teacher/lessons", teacherLessonsRoutes);

app.use("/api/teacher/gradebook", teacherGradebookRoutes);

// Get logged-in user
app.get("/api/auth/me", authMiddleware, (req, res) => {
    res.status(200).json({
        success: true,
        message: "You are authenticated successfully",
        user: req.user
    });
});

// Admin dashboard routes
app.use(
    "/api/admin/dashboard",
    adminDashboardRoutes
);

// Teacher dashboard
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

// Student dashboard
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

// Home route
app.get("/", (req, res) => {
    res.status(200).send(
        "Welcome to E-learning Management System API"
    );
});

export default app;
