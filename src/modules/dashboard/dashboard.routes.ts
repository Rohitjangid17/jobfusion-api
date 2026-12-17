import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import { getCandidateDashboardData, getRecruiterDashboardData } from "./dashboard.controller.ts";

const router = Router();

router.use(authenticate);

router.get("/candidate", authorize("candidate"), getCandidateDashboardData);
router.get("/recruiter", authorize("recruiter"), getRecruiterDashboardData);

export default router;
