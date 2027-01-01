import { z } from "zod";

export const createBackgroundCheckSchema = z.object({
    application_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid application ID"),
    provider: z.string().trim().min(2).max(100).optional(),
    expires_at: z.string().datetime().optional(),
    notes: z.string().trim().max(5000).optional(),
}).strict();

export const updateBackgroundCheckSchema = z.object({
    status: z.enum(["pending", "in_progress", "completed", "failed", "cancelled"]).optional(),
    consent_given: z.boolean().optional(),
    provider: z.string().trim().min(2).max(100).optional(),
    report_url: z.string().trim().url().max(2048).nullable().optional(),
    expires_at: z.string().datetime().nullable().optional(),
    notes: z.string().trim().max(5000).nullable().optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one field must be provided",
});

export type CreateBackgroundCheckInput = z.infer<typeof createBackgroundCheckSchema>;
export type UpdateBackgroundCheckInput = z.infer<typeof updateBackgroundCheckSchema>;
