import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createDataExportRequest, deletePrivacyData, getConsents, getExportDownload, getExportStatus, updateConsents } from "./privacy.controller.ts";
import { updatePrivacyConsentsSchema } from "./privacy.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/export-request", createDataExportRequest);
router.get("/export-status/:requestId", getExportStatus);
router.get("/export/:requestId", getExportDownload);
router.delete("/data", deletePrivacyData);
router.get("/consents", getConsents);
router.patch("/consents", validateRequest(updatePrivacyConsentsSchema), updateConsents);

export default router;
