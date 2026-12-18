
import { Router } from "express";
import { changePassword, deactivateAccount, deleteAccount, forgotPassword, getMe, getSessions, login, logout, refresh, register, resetPassword, revokeSession } from "./auth.controller.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { changePasswordSchema, confirmPasswordSchema, forgotPasswordSchema, loginSchema, refreshTokenSchema, registerSchema, resetPasswordSchema } from "./auth.validation.ts";
import authenticate from "../../middleware/authenticate.middleware.ts";

const router = Router();

router.post("/register", validateRequest(registerSchema), register);
router.post("/login", validateRequest(loginSchema), login);
router.post("/refresh", validateRequest(refreshTokenSchema), refresh);
router.post("/logout", validateRequest(refreshTokenSchema), logout);
router.post("/forgot-password", validateRequest(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", validateRequest(resetPasswordSchema), resetPassword);
router.get("/me", authenticate, getMe);
router.get("/sessions", authenticate, getSessions);
router.delete("/sessions/:sessionId", authenticate, revokeSession);
router.post("/change-password", authenticate, validateRequest(changePasswordSchema), changePassword);
router.patch("/deactivate", authenticate, validateRequest(confirmPasswordSchema), deactivateAccount);
router.delete("/account", authenticate, validateRequest(confirmPasswordSchema), deleteAccount);

export default router;
