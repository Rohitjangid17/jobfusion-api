
import { Router } from "express";
import { register, login, getMe } from "./auth.controller.js";
import validateRequest from "../../middleware/validate-request.middleware.js";
import { registerSchema, loginSchema } from "./auth.validation.js";
import authenticate from "../../middleware/authenticate.middleware.js";

const router = Router();

router.post("/register", validateRequest(registerSchema), register);
router.post("/login", validateRequest(loginSchema), login);
router.get("/me", authenticate, getMe);

export default router;
