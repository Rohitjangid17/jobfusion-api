import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";
import validateRequest from "../../middleware/validate-request.middleware.js";
import { createAdmin } from "./admins.controller.js";
import { createAdminSchema } from "./admins.validation.js";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize("super-admin"),
    validateRequest(createAdminSchema),
    createAdmin
);

export default router;
