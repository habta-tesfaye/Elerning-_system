
import { Router } from "express";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

import {
    enrollStudentController
} from "./enrollment.controller.js";

const router = Router();

// Protect all enrollment routes.
router.use(authMiddleware);

// Only students can enroll in courses.
router.use(allowRoles("student"));

router.use(maintenanceMiddleware);
// Enroll a student in a course.
// POST /api/student/enrollment/:courseId
router.post("/:courseId", enrollStudentController);

export default router;
