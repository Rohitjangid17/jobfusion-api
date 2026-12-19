import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { assignUserRole, createNewRole, getPermissions, getRoles, getUserPermissionList, updateExistingRole } from "./roles-permissions.controller.ts";
import { assignRoleSchema, createRoleSchema, updateRoleSchema } from "./roles-permissions.validation.ts";

const router = Router();

router.use(authenticate);

router.get("/permissions", authorize("super-admin"), getPermissions);
router.get("/roles", authorize("super-admin"), getRoles);
router.post("/roles", authorize("super-admin"), validateRequest(createRoleSchema), createNewRole);
router.patch("/roles/:roleId", authorize("super-admin"), validateRequest(updateRoleSchema), updateExistingRole);
router.patch("/users/:userId/role", authorize("super-admin"), validateRequest(assignRoleSchema), assignUserRole);
router.get("/users/:userId/permissions", authorize("super-admin"), getUserPermissionList);

export default router;