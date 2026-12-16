
import { Router } from "express";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

import {
    getStudentCoursesData,
    getStudentCourseDetails,
    getAvailableCoursesData
} from "./courses.controller.js";

const router = Router();

router.use(authMiddleware);
router.use(allowRoles("student"));
router.use(maintenanceMiddleware);

// Get all enrolled courses.
router.get("/", getStudentCoursesData);

// Get all published courses available for enrollment.
// Keep this route before /:courseId.
router.get("/available", getAvailableCoursesData);

// Get details of one enrolled course.
router.get("/:courseId", getStudentCourseDetails);

export default router;
