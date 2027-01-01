import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { deleteCandidateById, getCandidateById, getCandidates, getMyCandidateMatchSummary, getMyCandidateProfile, updateMyCandidateProfile } from "./candidates.controller.ts";
import { updateCandidateProfileSchema } from "./candidates.validation.ts";

const router = Router();

router.use(authenticate);

router.get("/me", authorize("candidate"), getMyCandidateProfile);
router.get("/me/match-summary", authorize("candidate"), getMyCandidateMatchSummary);
router.patch("/me", authorize("candidate"), validateRequest(updateCandidateProfileSchema), updateMyCandidateProfile);
router.get("/", authorize("admin", "recruiter"), getCandidates);
router.get("/:candidateId", authorize("admin", "recruiter"), getCandidateById);
router.delete("/:candidateId", authorize("admin"), deleteCandidateById);

export default router;
