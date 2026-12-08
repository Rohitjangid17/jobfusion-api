import { z } from "zod";

export const createSavedJobSchema = z.object({
    job_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid job ID")
}).strict();

export type CreateSavedJobInput = z.infer<typeof createSavedJobSchema>;
