
import { Router } from "express";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

import {
    getGrades,
    getGradesByCourse,
    getGradeById
} from "./grades.controller.js";

const router = Router();

// All routes require student authentication
router.use(authMiddleware);
router.use(allowRoles("student"));

router.use(maintenanceMiddleware);
// Get all student grades
router.get("/", getGrades);

// Get grades by course
router.get("/course/:courseId", getGradesByCourse);

// Get one grade by ID
router.get("/:id", getGradeById);

export default router;
