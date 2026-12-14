
import { Router } from "express";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";

import {
    getTeacherLessonsController,
    getTeacherLessonsByCourseController,
    getTeacherLessonDetailsController,
    createTeacherLessonController,
    updateTeacherLessonController,
    deleteTeacherLessonController
} from "./lessons.controller.js";

const router = Router();

// Authentication and teacher authorization.
router.use(authMiddleware);
router.use(allowRoles("teacher"));
router.use(maintenanceMiddleware);

// GET all lessons belonging to the teacher.
router.get("/", getTeacherLessonsController);

// GET lessons belonging to one course.
router.get(
    "/course/:courseId",
    getTeacherLessonsByCourseController
);

// CREATE a lesson.
router.post("/", createTeacherLessonController);

// GET one lesson.
router.get(
    "/:lessonId",
    getTeacherLessonDetailsController
);

// UPDATE a lesson.
router.put(
    "/:lessonId",
    updateTeacherLessonController
);

// DELETE a lesson.
router.delete(
    "/:lessonId",
    deleteTeacherLessonController
);

export default router;
