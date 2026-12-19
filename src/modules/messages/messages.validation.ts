import { z } from "zod";

export const createMessageSchema = z.object({
    recipient_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid recipient ID"),
    content: z.string().trim().min(1).max(5000),
}).strict();

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
