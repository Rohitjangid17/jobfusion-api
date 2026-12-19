import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import { deleteSecurityEvents, getSecurityEvent, getSecurityEvents } from "./security-events.controller.ts";

const router = Router();

router.use(authenticate);

router.get("/", getSecurityEvents);
router.get("/:eventId", getSecurityEvent);
router.delete("/", deleteSecurityEvents);

export default router;
