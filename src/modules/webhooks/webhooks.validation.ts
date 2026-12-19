import { z } from "zod";
import { WEBHOOK_EVENTS } from "../../shared/constants/index.ts";

export const createWebhookSchema = z.object({
    url: z.string().trim().url("Please enter a valid webhook URL").max(2048),
    events: z.array(z.enum(WEBHOOK_EVENTS)).min(1).max(WEBHOOK_EVENTS.length),
}).strict();

export const updateWebhookSchema = z.object({
    url: z.string().trim().url("Please enter a valid webhook URL").max(2048).optional(),
    events: z.array(z.enum(WEBHOOK_EVENTS)).min(1).max(WEBHOOK_EVENTS.length).optional(),
    is_active: z.boolean().optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one field must be provided",
});

export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;
export type UpdateWebhookInput = z.infer<typeof updateWebhookSchema>;
