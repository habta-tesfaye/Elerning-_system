
import { Router } from "express";

import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

import {
    enrollStudentController,
    unenrollStudentController
} from "./enrollment.controller.js";

const router = Router();

// Protect all enrollment routes.
router.use(authMiddleware);

// Only students can manage their own enrollment.
router.use(allowRoles("student"));

router.use(maintenanceMiddleware);

// Enroll in a course.
// POST /api/student/enrollment/:courseId
router.post("/:courseId", enrollStudentController);

// Unenroll from a course.
// DELETE /api/student/enrollment/:courseId
router.delete("/:courseId", unenrollStudentController);

export default router;
