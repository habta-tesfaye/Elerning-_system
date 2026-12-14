
import { Router } from "express";

import {
    addCourse,
    listCourses,
    getCourse,
    editCourse,
    changeCourseStatus,
    removeCourse
} from "./courses.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
const router = Router();

router.use(authMiddleware, allowRoles("teacher"),maintenanceMiddleware);

router.post("/", addCourse);
router.get("/", listCourses);
router.get("/:id", getCourse);
router.put("/:id", editCourse);
router.patch("/:id/status", changeCourseStatus);
router.delete("/:id", removeCourse);

export default router;
