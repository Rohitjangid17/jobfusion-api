
import { Router } from "express";
import { changePassword, deactivateAccount, deleteAccount, disableTwoFactorAuth, enableTwoFactorAuth, forgotPassword, getDevices, getMe, getSessions, getVerificationStatus, login, logout, markDeviceTrusted, refresh, register, removeDevice, removeOtherDevices, resetPassword, revokeSession, sendVerificationEmail, setupTwoFactorAuth, verifyEmail, verifyTwoFactorAuth } from "./auth.controller.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { changePasswordSchema, confirmPasswordSchema, disableTwoFactorSchema, enableTwoFactorSchema, forgotPasswordSchema, loginSchema, refreshTokenSchema, registerSchema, resetPasswordSchema, verifyEmailSchema, verifyTwoFactorSchema } from "./auth.validation.ts";
import authenticate from "../../middleware/authenticate.middleware.ts";

const router = Router();

router.post("/register", validateRequest(registerSchema), register);
router.post("/login", validateRequest(loginSchema), login);
router.post("/refresh", validateRequest(refreshTokenSchema), refresh);
router.post("/logout", validateRequest(refreshTokenSchema), logout);
router.post("/forgot-password", validateRequest(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", validateRequest(resetPasswordSchema), resetPassword);
router.post("/2fa/setup", authenticate, setupTwoFactorAuth);
router.post("/2fa/enable", authenticate, validateRequest(enableTwoFactorSchema), enableTwoFactorAuth);
router.post("/2fa/verify", validateRequest(verifyTwoFactorSchema), verifyTwoFactorAuth);
router.post("/2fa/disable", authenticate, validateRequest(disableTwoFactorSchema), disableTwoFactorAuth);
router.post("/send-verification-email", authenticate, sendVerificationEmail);
router.post("/verify-email", validateRequest(verifyEmailSchema), verifyEmail);
router.get("/verification-status", authenticate, getVerificationStatus);
router.get("/me", authenticate, getMe);
router.get("/sessions", authenticate, getSessions);
router.delete("/sessions/:sessionId", authenticate, revokeSession);
router.get("/devices", authenticate, getDevices);
router.delete("/devices", authenticate, validateRequest(refreshTokenSchema), removeOtherDevices);
router.delete("/devices/:deviceId", authenticate, removeDevice);
router.patch("/devices/:deviceId/trust", authenticate, markDeviceTrusted);
router.post("/change-password", authenticate, validateRequest(changePasswordSchema), changePassword);
router.patch("/deactivate", authenticate, validateRequest(confirmPasswordSchema), deactivateAccount);
router.delete("/account", authenticate, validateRequest(confirmPasswordSchema), deleteAccount);

export default router;
