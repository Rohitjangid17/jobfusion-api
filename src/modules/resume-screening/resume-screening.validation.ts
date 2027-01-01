import { z } from "zod";

export const parseResumeSchema = z.object({
    resume_url: z.string().trim().url().max(2048),
    skills: z.array(z.string().trim().min(1).max(60)).max(50).optional(),
    summary: z.string().trim().min(1).max(5000).optional(),
}).strict();

export type ParseResumeInput = z.infer<typeof parseResumeSchema>;
