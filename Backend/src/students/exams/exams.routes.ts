import { Router } from "express";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

import {
    getStudentExamsData,
    getStudentExamDetails,
    startStudentExamData,
    submitStudentExamData,
    getStudentExamAttemptData
} from "./exams.controller.js";

const router = Router();

router.use(authMiddleware);
router.use(allowRoles("student"));

router.use(maintenanceMiddleware);
// Get all published exams for enrolled courses.
router.get("/", getStudentExamsData);

// Get exam details and questions.
router.get("/:examId", getStudentExamDetails);

// Start an exam or resume an existing attempt.
router.post("/:examId/start", startStudentExamData);

// Submit answers for an attempt.
router.post("/attempts/:attemptId/submit", submitStudentExamData);

// View the student's own attempt.
router.get("/attempts/:attemptId", getStudentExamAttemptData);

export default router;