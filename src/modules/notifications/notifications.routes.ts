import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import { getNotifications, markAllAsRead, markNotificationAsRead } from "./notifications.controller.ts";

const router = Router();

router.use(authenticate, authorize("admin", "recruiter", "candidate"));

router.get("/", getNotifications);
router.patch("/read-all", markAllAsRead);
router.patch("/:notificationId/read", markNotificationAsRead);

export default router;
