import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createOnboarding, getOnboardingById, getOnboardings, updateOnboardingTask } from "./onboarding.controller.ts";
import { createOnboardingSchema, updateOnboardingTaskSchema } from "./onboarding.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/", authorize("admin", "recruiter"), validateRequest(createOnboardingSchema), createOnboarding);
router.get("/", authorize("admin", "recruiter", "candidate"), getOnboardings);
router.get("/:onboardingId", authorize("admin", "recruiter", "candidate"), getOnboardingById);
router.patch("/:onboardingId/tasks/:taskId", authorize("admin", "recruiter", "candidate"), validateRequest(updateOnboardingTaskSchema), updateOnboardingTask);

export default router;
