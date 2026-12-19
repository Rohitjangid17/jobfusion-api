import { z } from "zod";
import { API_KEY_SCOPES } from "../../shared/constants/index.ts";

export const createApiKeySchema = z.object({
    name: z.string().trim().min(2).max(100),
    scopes: z.array(z.enum(API_KEY_SCOPES)).min(1).max(API_KEY_SCOPES.length),
    expires_at: z.string().datetime().optional(),
}).strict();

export const updateApiKeySchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    scopes: z.array(z.enum(API_KEY_SCOPES)).min(1).max(API_KEY_SCOPES.length).optional(),
    expires_at: z.string().datetime().nullable().optional(),
    revoked_at: z.boolean().optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one field must be provided",
});

export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
export type UpdateApiKeyInput = z.infer<typeof updateApiKeySchema>;
