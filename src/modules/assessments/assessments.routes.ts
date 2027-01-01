import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { acceptInvitation, cancelInvitation, createNewAssessment, getAssessment, getAssessmentResultById, getInvitationResult, getInvitations, inviteAssessmentCandidate, submitAssessmentAnswers } from "./assessments.controller.ts";
import { createAssessmentSchema, inviteCandidateSchema, submitAssessmentSchema } from "./assessments.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/", authorize("admin", "recruiter"), validateRequest(createAssessmentSchema), createNewAssessment);
router.get("/invitations", authorize("candidate"), getInvitations);
router.patch("/invitations/:invitationId/accept", authorize("candidate"), acceptInvitation);
router.delete("/invitations/:invitationId", authorize("admin", "recruiter"), cancelInvitation);
router.get("/invitations/:invitationId/result", authorize("candidate"), getInvitationResult);
router.post("/:assessmentId/invite", authorize("admin", "recruiter"), validateRequest(inviteCandidateSchema), inviteAssessmentCandidate);
router.get("/:assessmentId", authorize("admin", "recruiter", "candidate"), getAssessment);
router.post("/:assessmentId/submit", authorize("candidate"), validateRequest(submitAssessmentSchema), submitAssessmentAnswers);
router.get("/:assessmentId/result", authorize("admin", "recruiter", "candidate"), getAssessmentResultById);

export default router;
