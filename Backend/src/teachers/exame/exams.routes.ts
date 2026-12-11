
import { Router } from "express";

import {
    createTeacherExam,
    listTeacherExams,
    getTeacherExam,
    updateTeacherExam,
    changeTeacherExamStatus,
    deleteTeacherExam
} from "./exams.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

const router = Router();

// Only authenticated teachers can access these routes
router.use(authMiddleware, allowRoles("teacher"));

// Create exam
router.post("/", createTeacherExam);

// Get all teacher exams
router.get("/", listTeacherExams);

// Get one exam
router.get("/:id", getTeacherExam);

// Update exam
router.put("/:id", updateTeacherExam);

// Update exam status
router.patch("/:id/status", changeTeacherExamStatus);

// Delete exam
router.delete("/:id", deleteTeacherExam);

export default router;
