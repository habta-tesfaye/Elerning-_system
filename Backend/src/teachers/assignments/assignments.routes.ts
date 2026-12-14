
import { Router } from "express";

import {
    addAssignment,
    listAssignments,
    getAssignment,
    editAssignment,
    changeAssignmentStatus,
    removeAssignment
} from "./assignments.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
const router = Router();

// Only authenticated teachers can manage assignments
router.use(authMiddleware, allowRoles("teacher"), maintenanceMiddleware);

// Create assignment
router.post("/", addAssignment);

// Get all teacher assignments
router.get("/", listAssignments);

// Get one assignment
router.get("/:id", getAssignment);

// Update assignment
router.put("/:id", editAssignment);

// Change assignment status
router.patch("/:id/status", changeAssignmentStatus);

// Delete assignment
router.delete("/:id", removeAssignment);

export default router;
