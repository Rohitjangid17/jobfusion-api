import { z } from "zod";
import {
    INTERVIEW_RECOMMENDATIONS,
} from "./interviews.model.ts";

const scheduledAtSchema = z.string().datetime().refine(
    (value) => new Date(value).getTime() > Date.now(),
    "Interview must be scheduled for a future date"
);

export const createInterviewSchema = z.object({
    application_id: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid application ID"),
    scheduled_at: scheduledAtSchema,
    duration_minutes: z.number().int().min(15).max(240),
    meeting_url: z.string().trim().url().max(2048).optional(),
}).strict();

export const updateInterviewSchema = z.object({
    scheduled_at: scheduledAtSchema.optional(),
    duration_minutes: z.number().int().min(15).max(240).optional(),
    meeting_url: z.string().trim().url().max(2048).optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one field must be provided",
});

export const submitInterviewFeedbackSchema = z.object({
    rating: z.number().int().min(1).max(5),
    comments: z.string().trim().max(5000).optional(),
    recommendation: z.enum(INTERVIEW_RECOMMENDATIONS),
}).strict();
