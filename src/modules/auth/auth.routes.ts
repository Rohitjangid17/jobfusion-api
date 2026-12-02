
import { Router } from "express";
import { register, login, getMe } from "./auth.controller.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { registerSchema, loginSchema } from "./auth.validation.ts";
import authenticate from "../../middleware/authenticate.middleware.ts";

const router = Router();

router.post("/register", validateRequest(registerSchema), register);
router.post("/login", validateRequest(loginSchema), login);
router.get("/me", authenticate, getMe);

export default router;
