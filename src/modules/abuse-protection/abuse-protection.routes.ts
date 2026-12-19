import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { blockIp, getAbuseEvents, getBlockedIps, getRateLimits, unblockIp } from "./abuse-protection.controller.ts";
import { blockIpSchema } from "./abuse-protection.validation.ts";

const router = Router();

router.use(authenticate, authorize("admin", "super-admin"));

router.get("/rate-limits", getRateLimits);
router.post("/block-ip", validateRequest(blockIpSchema), blockIp);
router.delete("/block-ip/:ip", unblockIp);
router.get("/blocked-ips", getBlockedIps);
router.get("/abuse-events", getAbuseEvents);

export default router;
