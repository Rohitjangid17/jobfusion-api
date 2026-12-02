import type { z } from "zod";
import type { createAdminSchema, updateAdminSchema } from "./admins.validation.ts";

export type CreateAdminInput = z.infer<typeof createAdminSchema>;
export type UpdateAdminInput = z.infer<typeof updateAdminSchema>;

export interface AdminResponse {
    id: string;
    name: string;
    email: string;
    role: "admin";
    is_active: boolean;
}