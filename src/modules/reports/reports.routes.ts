import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import { getHiringPipeline } from "./reports.controller.ts";

const router = Router();

router.use(authenticate, authorize("admin", "recruiter"));
router.get("/hiring-pipeline", getHiringPipeline);

export default router;
