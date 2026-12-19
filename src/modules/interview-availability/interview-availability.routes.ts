import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createInterviewAvailability, deleteInterviewAvailability, getInterviewAvailability, getInterviewSlots, updateInterviewAvailability } from "./interview-availability.controller.ts";
import { createAvailabilitySchema, updateAvailabilitySchema } from "./interview-availability.validation.ts";

const router = Router();

router.use(authenticate, authorize("admin", "recruiter"));

router.post("/", validateRequest(createAvailabilitySchema), createInterviewAvailability);
router.get("/", getInterviewAvailability);
router.get("/slots", getInterviewSlots);
router.patch("/:availabilityId", validateRequest(updateAvailabilitySchema), updateInterviewAvailability);
router.delete("/:availabilityId", deleteInterviewAvailability);

export default router;
