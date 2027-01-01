import { z } from "zod";

export const createAssessmentSchema = z.object({
    job_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid job ID"),
    title: z.string().trim().min(2).max(150),
    duration_minutes: z.number().int().min(5).max(240),
    pass_score: z.number().int().min(0).max(100),
    questions: z.array(z.object({
        question: z.string().trim().min(1).max(1000),
        options: z.array(z.string().trim().min(1).max(500)).min(2).max(10),
        correct_option: z.number().int().min(0),
    }).refine((input) => input.correct_option < input.options.length, {
        message: "Correct option index is out of range",
        path: ["correct_option"],
    })).min(1).max(100),
}).strict();

export const submitAssessmentSchema = z.object({
    answers: z.array(z.number().int().min(0)).min(1).max(100),
}).strict();

export const inviteCandidateSchema = z.object({
    candidate_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid candidate ID"),
    expires_at: z.string().datetime(),
}).strict();

export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;
export type SubmitAssessmentInput = z.infer<typeof submitAssessmentSchema>;
export type InviteCandidateInput = z.infer<typeof inviteCandidateSchema>;
