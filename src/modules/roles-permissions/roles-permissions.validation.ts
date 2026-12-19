import { z } from "zod";
import { PERMISSIONS } from "../../shared/constants/index.ts";

export const createRoleSchema = z.object({
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().min(1).max(500).optional(),
    permissions: z.array(z.enum(PERMISSIONS)).max(PERMISSIONS.length).default([]),
}).strict();

export const updateRoleSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().min(1).max(500).optional(),
    permissions: z.array(z.enum(PERMISSIONS)).max(PERMISSIONS.length).optional(),
    is_active: z.boolean().optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one field must be provided",
});

export const assignRoleSchema = z.object({
    role_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid role ID"),
}).strict();

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type AssignRoleInput = z.infer<typeof assignRoleSchema>;
