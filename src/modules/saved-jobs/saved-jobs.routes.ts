import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import {
    createSavedJob,
    getSavedJobs,
    removeSavedJob,
} from "./saved-jobs.controller.ts";
import { createSavedJobSchema } from "./saved-jobs.validation.ts";

const router = Router();

router.use(authenticate, authorize("candidate"));

router.post("/", validateRequest(createSavedJobSchema), createSavedJob);
router.get("/", getSavedJobs);
router.delete("/:jobId", removeSavedJob);

export default router;
