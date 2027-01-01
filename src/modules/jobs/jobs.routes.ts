import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createJob, deleteJobById, getJobById, getJobs, getJobMatchExplanationById, getRecommendedJobs, regenerateJobMatchExplanation, updateJobById } from "./jobs.controller.ts";
import { createJobSchema, updateJobSchema } from "./jobs.validation.ts";

const router = Router();

router.use(authenticate);

router.get("/", authorize("admin", "recruiter", "candidate"), getJobs);
router.get("/recommended", authorize("candidate"), getRecommendedJobs);
router.get("/:jobId/match-explanation", authorize("candidate"), getJobMatchExplanationById);
router.post("/:jobId/match-explanation/regenerate", authorize("candidate"), regenerateJobMatchExplanation);
router.get("/:jobId", authorize("admin", "recruiter", "candidate"), getJobById);
router.post("/", authorize("admin", "recruiter"), validateRequest(createJobSchema), createJob);
router.patch("/:jobId", authorize("admin", "recruiter"), validateRequest(updateJobSchema), updateJobById);
router.delete("/:jobId", authorize("admin", "recruiter"), deleteJobById);

export default router;
