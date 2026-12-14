
import { Router } from "express";

import {
    getCourseGradebookController
} from "./gradebook.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";

const router = Router();

router.use(authMiddleware);
router.use(allowRoles("teacher"));
router.use(maintenanceMiddleware);

router.get(
    "/course/:courseId",
    getCourseGradebookController
);

export default router;
