
import { Router } from "express";

import {
    listAssignmentSubmissions,
    getStudentSubmission,
    gradeStudentSubmission
} from "./submissions.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
const router = Router();

// Only authenticated teachers can access submissions and grading
router.use(authMiddleware, allowRoles("teacher"), maintenanceMiddleware);

// View all submissions for one assignment
router.get(
    "/assignment/:assignmentId",
    listAssignmentSubmissions
);

// View one student submission
router.get(
    "/:id",
    getStudentSubmission
);

// Grade a student submission
router.patch(
    "/:id/grade",
    gradeStudentSubmission
);

export default router;
