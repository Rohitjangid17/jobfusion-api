import { z } from "zod";
import { INTERVIEW_RECOMMENDATIONS } from "../../shared/constants/index.ts";

const scheduledAtSchema = z.string().datetime().refine((value) => new Date(value).getTime() > Date.now(), "Interview must be scheduled for a future date");

export const createInterviewSchema = z.object({
    application_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid application ID"),
    scheduled_at: scheduledAtSchema,
    duration_minutes: z.number().int().min(15).max(240),
    meeting_url: z.string().trim().url().max(2048).optional(),
}).strict();

export const updateInterviewSchema = z.object({
    scheduled_at: scheduledAtSchema.optional(),
    duration_minutes: z.number().int().min(15).max(240).optional(),
    meeting_url: z.string().trim().url().max(2048).optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one field must be provided"
});

export const submitInterviewFeedbackSchema = z.object({
    rating: z.number().int().min(1).max(5),
    comments: z.string().trim().max(5000).optional(),
    recommendation: z.enum(INTERVIEW_RECOMMENDATIONS),
}).strict();

export const getAvailableInterviewSlotsSchema = z.object({
    application_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid application ID"),
    interviewer_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid interviewer ID"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD"),
}).strict();

export const bookInterviewSlotSchema = z.object({
    application_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid application ID"),
    interviewer_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid interviewer ID"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD"),
    start_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must use HH:mm"),
    duration_minutes: z.number().int().min(15).max(240),
    meeting_url: z.string().trim().url().max(2048).optional(),
}).strict();

export const setInterviewReminderSchema = z.object({
    minutes_before: z.enum(["15", "30", "60", "1440"]).transform(Number).pipe(
        z.number().refine((value) => [15, 30, 60, 1440].includes(value))
    ),
}).strict();

export const createInterviewMeetingSchema = z.object({
    provider: z.enum(["internal", "jitsi", "custom"]).default("jitsi"),
    meeting_url: z.string().trim().url().max(2048).optional(),
}).strict();

export const updateInterviewNotesSchema = z.object({
    notes: z.string().trim().max(10000).optional(),
    rubric: z.array(z.object({
        criterion: z.string().trim().min(1).max(150),
        score: z.number().int().min(0).max(10),
        max_score: z.number().int().min(1).max(10).default(10),
        comments: z.string().trim().max(2000).optional(),
    }).refine((input) => input.score <= input.max_score, {
        message: "Score cannot exceed max score",
        path: ["score"],
    })).max(50).optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one field must be provided",
});

export const upsertInterviewRecordingSchema = z.object({
    recording_url: z.string().trim().url().max(2048).optional(),
    transcript: z.string().trim().max(50000).optional(),
    status: z.enum(["processing", "ready", "failed", "deleted"]).optional(),
    duration_seconds: z.number().int().min(0).max(86400).optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one recording field must be provided",
});
