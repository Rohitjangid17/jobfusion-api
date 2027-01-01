import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createNewAssessment, getAssessment, getAssessmentResultById, submitAssessmentAnswers } from "./assessments.controller.ts";
import { createAssessmentSchema, submitAssessmentSchema } from "./assessments.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/", authorize("admin", "recruiter"), validateRequest(createAssessmentSchema), createNewAssessment);
router.get("/:assessmentId", authorize("admin", "recruiter", "candidate"), getAssessment);
router.post("/:assessmentId/submit", authorize("candidate"), validateRequest(submitAssessmentSchema), submitAssessmentAnswers);
router.get("/:assessmentId/result", authorize("admin", "recruiter", "candidate"), getAssessmentResultById);

export default router;
