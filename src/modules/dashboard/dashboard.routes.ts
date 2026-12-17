import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import { getCandidateDashboardData } from "./dashboard.controller.ts";

const router = Router();

router.use(authenticate, authorize("candidate"));

router.get("/candidate", getCandidateDashboardData);

export default router;
