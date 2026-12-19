import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { getPreferences, resetPreferences, updatePreferences } from "./notification-preferences.controller.ts";
import { updateNotificationPreferencesSchema } from "./notification-preferences.validation.ts";

const router = Router();

router.use(authenticate);

router.get("/", getPreferences);
router.patch("/", validateRequest(updateNotificationPreferencesSchema), updatePreferences);
router.post("/reset", resetPreferences);

export default router;
