import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createApplication, getApplicationById, getApplications, updateApplicationStatus, withdrawApplication, } from "./applications.controller.ts";
import { createApplicationSchema, updateApplicationStatusSchema, } from "./applications.validation.ts";

const router = Router();

router.use(authenticate);

router.post( "/", authorize("candidate"), validateRequest(createApplicationSchema), createApplication ); 
router.get( "/", authorize("admin", "recruiter", "candidate"), getApplications ); 
router.get( "/:applicationId", authorize("admin", "recruiter", "candidate"), getApplicationById ); 
router.patch( "/:applicationId/status", authorize("admin", "recruiter"), validateRequest(updateApplicationStatusSchema), updateApplicationStatus ); 
router.delete( "/:applicationId", authorize("candidate"), withdrawApplication );

export default router;
