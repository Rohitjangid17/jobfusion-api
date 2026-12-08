import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createJobAlertForCandidate, getJobAlerts, removeJobAlert } from "./job-alerts.controller.ts";
import { createJobAlertSchema } from "./job-alerts.validation.ts";

const router = Router();

router.use(authenticate, authorize("candidate"));

router.post("/", validateRequest(createJobAlertSchema), createJobAlertForCandidate);
router.get("/", getJobAlerts);
router.delete("/:alertId", removeJobAlert);

export default router;
