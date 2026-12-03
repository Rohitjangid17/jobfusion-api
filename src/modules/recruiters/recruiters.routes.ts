import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createRecruiter, deleteRecruiterById, getRecruiterById, getRecruiters, updateRecruiterById } from "./recruiters.controller.ts";
import { createRecruiterSchema, updateRecruiterSchema } from "./recruiters.validation.ts";

const router = Router();

router.use(authenticate, authorize("admin"));

router.post("/", validateRequest(createRecruiterSchema), createRecruiter);
router.get("/", getRecruiters);
router.get("/:recruiterId", getRecruiterById);
router.patch("/:recruiterId", validateRequest(updateRecruiterSchema), updateRecruiterById);
router.delete("/:recruiterId", deleteRecruiterById);

export default router;
