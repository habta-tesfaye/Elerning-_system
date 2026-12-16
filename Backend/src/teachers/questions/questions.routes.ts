
import { Router } from "express";

import questionUpload from "./questions.upload.js";

import {
    createTeacherQuestion,
    listTeacherQuestions,
    getTeacherQuestion,
    updateTeacherQuestion,
    deleteTeacherQuestion,
    uploadQuestionAttachment,
    reviewTeacherQuestion,
    extractTeacherExamPdf
} from "./questions.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";

const router = Router();

// Protect all question routes
router.use(
    authMiddleware,
    allowRoles("teacher"),
    maintenanceMiddleware
);

// Upload question attachment
router.post(
    "/upload/:examId",
    questionUpload.single("attachment"),
    uploadQuestionAttachment
);

// Extract text from uploaded exam PDF
router.post(
    "/:examId/extract",
    extractTeacherExamPdf
);

// Create question
router.post(
    "/:examId",
    createTeacherQuestion
);

// Get all questions for an exam
router.get(
    "/:examId",
    listTeacherQuestions
);

// Approve or reject a question
router.patch(
    "/:examId/:questionId/review",
    reviewTeacherQuestion
);

// Get one question
router.get(
    "/:examId/:questionId",
    getTeacherQuestion
);

// Update question
router.put(
    "/:examId/:questionId",
    updateTeacherQuestion
);

// Delete question
router.delete(
    "/:examId/:questionId",
    deleteTeacherQuestion
);

export default router;
