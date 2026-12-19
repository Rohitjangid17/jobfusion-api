import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createRecoveryCodes, deleteRecoveryCodes, getRecoveryCodesStatus, recoverWithCode } from "./recovery-codes.controller.ts";
import { useRecoveryCodeSchema } from "./recovery-codes.validation.ts";

const router = Router();

router.post("/", authenticate, createRecoveryCodes);
router.post("/recover", validateRequest(useRecoveryCodeSchema), recoverWithCode);
router.get("/status", authenticate, getRecoveryCodesStatus);
router.delete("/", authenticate, deleteRecoveryCodes);

export default router;
