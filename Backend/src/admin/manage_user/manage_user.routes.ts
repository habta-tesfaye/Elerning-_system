
import { Router } from "express";
import { maintenanceMiddleware } from "../../middleware/maintenance.middleware.js";
import {
    addUser,
    getUsers,
    getUser,
    editUser,
    changeUserStatus,
    removeUser
} from "./manage_user.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

const router = Router();

// All Manage Users routes require authentication
// Only administrators can access these routes.
router.use(authMiddleware, allowRoles("admin"), maintenanceMiddleware);

// 1. Create a new user
router.post("/", addUser);

// 2. Get all users
router.get("/", getUsers);

// 3. Get one user by ID
router.get("/:id", getUser);

// 4. Update user email or role
router.put("/:id", editUser);

// 5. Change user status
router.patch("/:id/status", changeUserStatus);

// 6. Delete user
router.delete("/:id", removeUser);

export default router;
