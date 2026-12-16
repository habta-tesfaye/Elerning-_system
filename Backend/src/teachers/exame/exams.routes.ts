
import { Router } from "express";

import questionRoutes from "../questions/questions.routes.js";
import questionUpload from "../questions/questions.upload.js";

import {
    createTeacherExam,
    listTeacherExams,
    getTeacherExam,
    updateTeacherExam,
    changeTeacherExamStatus,
    deleteTeacherExam,
    uploadTeacherExamPdf
} from "./exams.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";

const router = Router();

// Existing question management routes
router.use("/questions", questionRoutes);

// Protect teacher exam routes
router.use(
    authMiddleware,
    allowRoles("teacher"),
    maintenanceMiddleware
);

// Upload original PDF for an exam
router.post(
    "/:id/pdf",
    questionUpload.single("attachment"),
    uploadTeacherExamPdf
);

// Create exam
router.post("/", createTeacherExam);

// Get all teacher exams
router.get("/", listTeacherExams);

// Get one exam
router.get("/:id", getTeacherExam);

// Update exam
router.put("/:id", updateTeacherExam);

// Change exam status
router.patch("/:id/status", changeTeacherExamStatus);

// Delete exam
router.delete("/:id", deleteTeacherExam);

export default router;
