import { Router} from "express";
import { registerController , loginController} from "./auth.controller.js";
const router = Router();
 // student ,admin and teacher registeration endpoint
 router.post("/register", registerController);
 // login endpoint
 router.post("/login", loginController);

export default router;
