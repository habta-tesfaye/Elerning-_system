
import { Router } from "express";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import {
    getStudentCourseProgressController,
    getStudentLessonsData,
    getStudentCourseLessons,
    getStudentLessonDetails,
    completeStudentLessonController,
    getStudentCompletedLessonsController
} from "./lessons.controller.js";

const router = Router();

// Protect all student lesson routes.
router.use(authMiddleware);

// Only students can access these routes.
router.use(allowRoles("student"));
router.use(maintenanceMiddleware);
// Get all lessons for the student.
router.get("/", getStudentLessonsData);

// Get lessons belonging to a course.
router.get("/course/:courseId", getStudentCourseLessons);

// Get completed lessons for a course.
router.get(
    "/course/:courseId/completed",
    getStudentCompletedLessonsController
);
// Get course completion progress.
// GET /api/student/lessons/course/:courseId/progress
router.get(
    "/course/:courseId/progress",
    getStudentCourseProgressController
);
// Mark a lesson as completed.
router.post(
    "/:lessonId/complete",
    completeStudentLessonController
);

// Get one lesson by ID.
router.get("/:lessonId", getStudentLessonDetails);

export default router;
