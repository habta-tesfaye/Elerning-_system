
import { Router } from "express";

import {authMiddleware} from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import {
    listTeacherGrades,
    listCourseStudents,
    getStudentGrade,
    createOrUpdateGrade
} from "./grades.controller.js";

const router = Router();

router.use(authMiddleware);
router.use(allowRoles("teacher"));
router.use(maintenanceMiddleware);
router.get("/", listTeacherGrades);

router.get("/course/:courseId/students", listCourseStudents);

router.get("/:id", getStudentGrade);

router.post("/", createOrUpdateGrade);

export default router;
