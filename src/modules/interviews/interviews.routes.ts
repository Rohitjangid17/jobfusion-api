import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { cancelInterview, createInterview, getInterviewById, getInterviews, submitInterviewFeedback, updateInterview, } from "./interviews.controller.ts";
import { createInterviewSchema, submitInterviewFeedbackSchema, updateInterviewSchema, } from "./interviews.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/", authorize("admin", "recruiter"), validateRequest(createInterviewSchema), createInterview);
router.get("/", authorize("admin", "recruiter", "candidate"), getInterviews);
router.get("/:interviewId", authorize("admin", "recruiter", "candidate"), getInterviewById);
router.patch("/:interviewId", authorize("admin", "recruiter"), validateRequest(updateInterviewSchema), updateInterview);
router.post("/:interviewId/feedback", authorize("admin", "recruiter"), validateRequest(submitInterviewFeedbackSchema), submitInterviewFeedback);
router.delete("/:interviewId", authorize("admin", "recruiter"), cancelInterview);

export default router;
