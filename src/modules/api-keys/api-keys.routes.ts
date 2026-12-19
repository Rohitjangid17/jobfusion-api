import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createNewApiKey, getApiKeys, revokeExistingApiKey, rotateExistingApiKey, updateExistingApiKey } from "./api-keys.controller.ts";
import { createApiKeySchema, updateApiKeySchema } from "./api-keys.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/", validateRequest(createApiKeySchema), createNewApiKey);
router.get("/", getApiKeys);
router.patch("/:keyId", validateRequest(updateApiKeySchema), updateExistingApiKey);
router.delete("/:keyId", revokeExistingApiKey);
router.post("/:keyId/rotate", rotateExistingApiKey);

export default router;
