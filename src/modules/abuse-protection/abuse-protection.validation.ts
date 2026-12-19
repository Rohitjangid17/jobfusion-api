import { z } from "zod";

export const blockIpSchema = z.object({
    ip_address: z.string().trim().min(1).max(100),
    reason: z.string().trim().min(2).max(500),
    expires_at: z.string().datetime().optional(),
}).strict();

export type BlockIpInput = z.infer<typeof blockIpSchema>;
