import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import { getAdminDashboardData, getCandidateDashboardData, getRecruiterDashboardData } from "./dashboard.controller.ts";

const router = Router();

router.use(authenticate);

router.get("/candidate", authorize("candidate"), getCandidateDashboardData);
router.get("/recruiter", authorize("recruiter"), getRecruiterDashboardData);
router.get("/admin", authorize("admin", "super-admin"), getAdminDashboardData);

export default router;
