import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { getScreeningResults, parseResume, screenCandidates } from "./resume-screening.controller.ts";
import { parseResumeSchema } from "./resume-screening.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/candidates/:candidateId/resume/parse", authorize("admin", "recruiter", "candidate"), validateRequest(parseResumeSchema), parseResume);
router.post("/jobs/:jobId/screen-candidates", authorize("admin", "recruiter"), screenCandidates);
router.get("/jobs/:jobId/screening-results", authorize("admin", "recruiter"), getScreeningResults);

export default router;
