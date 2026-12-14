
import { Router } from "express";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

import {
    getCertificates,
    getCertificatesByCourse,
    getCertificateById
} from "./certificates.controller.js";

const router = Router();

// Require student authentication
router.use(authMiddleware);
router.use(allowRoles("student"));

router.use(maintenanceMiddleware);
// Get all student certificates
router.get("/", getCertificates);

// Get certificates by course
router.get("/course/:courseId", getCertificatesByCourse);

// Get certificate details
router.get("/:id", getCertificateById);

export default router;
