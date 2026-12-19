import { z } from "zod";

export const reportMessageSchema = z.object({
    reported_user_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid user ID"),
    message_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid message ID").optional(),
    reason: z.enum(["spam", "harassment", "hate_speech", "inappropriate", "other"]),
    details: z.string().trim().max(2000).optional(),
}).strict();

export type ReportMessageInput = z.infer<typeof reportMessageSchema>;
