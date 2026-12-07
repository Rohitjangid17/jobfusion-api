import { z } from "zod";
import { APPLICATION_STATUSES } from "../../shared/constants/index.ts";

export const createApplicationSchema = z.object({
    job_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid job ID"),
    cover_letter: z.string().trim().max(5000).optional()
}).strict();

export const updateApplicationStatusSchema = z.object({
    status: z.enum(APPLICATION_STATUSES).refine((status) => status !== "submitted" && status !== "withdrawn", "Use the candidate withdrawal endpoint for withdrawn applications")
}).strict();
