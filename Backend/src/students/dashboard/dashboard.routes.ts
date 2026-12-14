
import { Router } from "express";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import { getStudentDashboardData } from "./dashboard.controller.js";

const router = Router();

router.use(authMiddleware);
router.use(allowRoles("student"));
router.use(maintenanceMiddleware);
router.get("/", getStudentDashboardData);

export default router;
