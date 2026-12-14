import { Router } from "express";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import {
    getStudentAssignmentsData,
    getStudentAssignmentDetails,
    getStudentSubmissionData,
    submitStudentAssignmentData
} from "./assignments.controller.js";

const router = Router();

router.use(authMiddleware);
router.use(allowRoles("student"));

router.use(maintenanceMiddleware);
// Get all published assignments.
router.get("/", getStudentAssignmentsData);

// Get one assignment's details.
router.get("/:assignmentId", getStudentAssignmentDetails);

// Get the student's submission and teacher feedback.
router.get("/:assignmentId/submission", getStudentSubmissionData);

// Submit an assignment or requested resubmission.
router.post("/:assignmentId/submit", submitStudentAssignmentData);

export default router;