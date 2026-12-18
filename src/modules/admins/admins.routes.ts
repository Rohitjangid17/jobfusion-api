import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { createAdmin, deleteAdminById, getAdminById, getAdmins, reactivateAdminById, updateAdminById } from "./admins.controller.ts";
import { createAdminSchema, updateAdminSchema } from "./admins.validation.ts";

const router = Router();

router.use(authenticate, authorize("super-admin"));

router.post("/", validateRequest(createAdminSchema), createAdmin);
router.get("/", getAdmins);
router.get("/:adminId", getAdminById);
router.patch("/:adminId/reactivate", reactivateAdminById);
router.patch("/:adminId", validateRequest(updateAdminSchema), updateAdminById);
router.delete("/:adminId", deleteAdminById);

export default router;
