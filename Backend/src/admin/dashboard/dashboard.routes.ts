
import { Router } from "express";

import { getAdminDashboard } from "./dashboard.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

const router = Router();

router.get(
    "/",
    authMiddleware,
    allowRoles("admin"),
    getAdminDashboard
);

export default router;
