import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import { getAuditLog, getAuditLogs } from "./audit-logs.controller.ts";

const router = Router();

router.use(authenticate, authorize("admin", "super-admin"));

router.get("/", getAuditLogs);
router.get("/:logId", getAuditLog);

export default router;
