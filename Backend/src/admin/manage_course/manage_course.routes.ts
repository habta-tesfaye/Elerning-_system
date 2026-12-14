
import { Router } from "express";

import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

import {
    listPendingCourses,
    listAllTeacherCourses,
    getCourseDetails,
    approveCourseController,
    rejectCourseController
} from "./manage_course.controller.js";

const router = Router();

// Protect all admin course routes
router.use(
    authMiddleware,
    allowRoles("admin"),
    maintenanceMiddleware
);

// Get all courses created by teachers
router.get("/", listAllTeacherCourses);

// Get all courses waiting for approval
router.get("/pending", listPendingCourses);

// Get one course
router.get("/:id", getCourseDetails);

// Approve and publish a course
router.patch("/:id/approve", approveCourseController);

// Reject a course
router.patch("/:id/reject", rejectCourseController);

export default router;
