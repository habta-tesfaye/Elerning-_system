
import { Router } from "express";

import {
    getSettings,
    getSetting,
    getPublicGeneralSettings,
    addSetting,
    editSetting,
    removeSetting
} from "./settings.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

const router = Router();

// Public general settings for the website header and home page
router.get("/public/general", getPublicGeneralSettings);

// Only authenticated administrators can access settings
router.use(authMiddleware, allowRoles("admin"));

// Get all settings
router.get("/", getSettings);

// Get one setting by key
router.get("/:key", getSetting);

// Create a setting
router.post("/", addSetting);

// Update a setting
router.put("/:key", editSetting);

// Delete a setting
router.delete("/:key", removeSetting);

export default router;
