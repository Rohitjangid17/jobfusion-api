import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createNewBackgroundCheck, deleteExistingBackgroundCheck, getBackgroundCheck, getBackgroundChecks, giveConsent, updateExistingBackgroundCheck } from "./background-checks.controller.ts";
import { createBackgroundCheckSchema, updateBackgroundCheckSchema } from "./background-checks.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/", authorize("admin", "recruiter"), validateRequest(createBackgroundCheckSchema), createNewBackgroundCheck);
router.get("/", authorize("admin", "recruiter", "candidate"), getBackgroundChecks);
router.get("/:checkId", authorize("admin", "recruiter", "candidate"), getBackgroundCheck);
router.patch("/:checkId/consent", authorize("candidate"), giveConsent);
router.patch("/:checkId", authorize("admin", "recruiter"), validateRequest(updateBackgroundCheckSchema), updateExistingBackgroundCheck);
router.delete("/:checkId", authorize("admin", "recruiter"), deleteExistingBackgroundCheck);

export default router;
