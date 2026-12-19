import type { z } from "zod";
import type { assignRoleSchema, createRoleSchema, updateRoleSchema } from "./roles-permissions.validation.ts";
import type { PERMISSIONS } from "../../shared/constants/index.ts";

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type AssignRoleInput = z.infer<typeof assignRoleSchema>;

export interface RoleResponse {
    id: string;
    name: string;
    description: string | null;
    permissions: Permission[];
    is_active: boolean;
}

export interface UserPermissionResponse {
    user_id: string;
    base_role: string;
    custom_role: RoleResponse | null;
    permissions: Permission[];
}

export type Permission = (typeof PERMISSIONS)[number];