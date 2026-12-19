import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createNewWebhook, deleteExistingWebhook, getExistingWebhookDeliveries, getWebhooks, testExistingWebhook, updateExistingWebhook } from "./webhooks.controller.ts";
import { createWebhookSchema, updateWebhookSchema } from "./webhooks.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/", validateRequest(createWebhookSchema), createNewWebhook);
router.get("/", getWebhooks);
router.patch("/:webhookId", validateRequest(updateWebhookSchema), updateExistingWebhook);
router.delete("/:webhookId", deleteExistingWebhook);
router.post("/:webhookId/test", testExistingWebhook);
router.get("/:webhookId/deliveries", getExistingWebhookDeliveries);

export default router;
