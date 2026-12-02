import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createAdmin } from "./admins.controller.ts";
import { createAdminSchema } from "./admins.validation.ts";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize("super-admin"),
    validateRequest(createAdminSchema),
    createAdmin
);

export default router;
