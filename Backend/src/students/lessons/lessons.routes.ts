import { Router } from "express";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

import {
    getStudentLessonsData,
    getStudentCourseLessons,
    getStudentLessonDetails
} from "./lessons.controller.js";

const router = Router();

// Only authenticated students can access these routes.
router.use(authMiddleware);
router.use(allowRoles("student"));

// Get all lessons from enrolled courses.
router.get("/", getStudentLessonsData);

// Get lessons from one enrolled course.
router.get("/course/:courseId", getStudentCourseLessons);

// Get details of one lesson.
router.get("/:lessonId", getStudentLessonDetails);

export default router;