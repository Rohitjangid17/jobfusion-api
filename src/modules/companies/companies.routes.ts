import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createCompany, deleteCompanyById, getCompanies, getCompanyById, updateCompanyById } from "./companies.controller.ts";
import { createCompanySchema, updateCompanySchema } from "./companies.validation.ts";

const router = Router();

router.use(authenticate, authorize("admin"));

router.post("/", validateRequest(createCompanySchema), createCompany);
router.get("/", getCompanies);
router.get("/:companyId", getCompanyById);
router.patch("/:companyId", validateRequest(updateCompanySchema), updateCompanyById);
router.delete("/:companyId", deleteCompanyById);

export default router;
