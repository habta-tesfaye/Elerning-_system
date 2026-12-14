
import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { allowRoles } from "../middleware/role.middleware.js";
import { upload } from "./upload.middleware.js";
import { uploadFileController } from "./upload.controller.js";
import { uploadErrorMiddleware } from "./upload.error.middleware.js";

const router = Router();

router.post(
    "/",
    authMiddleware,
    allowRoles("student", "teacher"),
    upload.single("file"),
    uploadFileController
);

router.use(uploadErrorMiddleware);

export default router;
