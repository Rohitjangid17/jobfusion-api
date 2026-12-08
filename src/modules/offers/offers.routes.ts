import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createOffer, decideOffer, getOfferById, getOffers, withdrawOffer } from "./offers.controller.ts";
import { createOfferSchema, offerDecisionSchema } from "./offers.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/", authorize("admin", "recruiter"), validateRequest(createOfferSchema), createOffer); 
router.get("/", authorize("admin", "recruiter", "candidate"), getOffers); 
router.get("/:offerId", authorize("admin", "recruiter", "candidate"), getOfferById); 
router.patch("/:offerId/decision", authorize("candidate"), validateRequest(offerDecisionSchema), decideOffer); 
router.delete("/:offerId", authorize("admin", "recruiter"), withdrawOffer);

export default router;
