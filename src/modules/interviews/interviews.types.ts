import type { Types } from "mongoose";
import type { z } from "zod";
import type { AuthenticatedUser } from "../auth/auth.types.ts";
import type { InterviewDocument } from "./interviews.model.ts";
import type { createInterviewSchema, submitInterviewFeedbackSchema, updateInterviewSchema, getAvailableInterviewSlotsSchema, bookInterviewSlotSchema, createInterviewMeetingSchema, setInterviewReminderSchema, updateInterviewNotesSchema, upsertInterviewRecordingSchema, } from "./interviews.validation.ts";

export type InterviewActor = Pick<AuthenticatedUser, "id" | "role" | "company_id">;
export type CreateInterviewInput = z.infer<typeof createInterviewSchema>;
export type UpdateInterviewInput = z.infer<typeof updateInterviewSchema>;
export type SubmitInterviewFeedbackInput = z.infer<typeof submitInterviewFeedbackSchema>;
export type GetAvailableInterviewSlotsInput = z.infer<typeof getAvailableInterviewSlotsSchema>;
export type BookInterviewSlotInput = z.infer<typeof bookInterviewSlotSchema>;
export type CreateInterviewMeetingInput = z.infer<typeof createInterviewMeetingSchema>;
export type SetInterviewReminderInput = z.infer<typeof setInterviewReminderSchema>;
export type UpdateInterviewNotesInput = z.infer<typeof updateInterviewNotesSchema>;
export type UpsertInterviewRecordingInput = z.infer<typeof upsertInterviewRecordingSchema>;

export interface InterviewFilter {
    application_id?: | string | Types.ObjectId | { $in: Array<string | Types.ObjectId> };
    status?: InterviewDocument["status"];
}

export interface InterviewResponse {
    id: string;
    application_id: string;
    candidate_id: string;
    scheduled_at: Date;
    duration_minutes: number;
    meeting_url: string | null;
    status: InterviewDocument["status"];
    feedback: Feedback | null;
}

export interface Feedback {
    rating: number | null;
    comments: string | null;
    recommendation: InterviewDocument["recommendation"] | null;
    submitted_at: Date | null;
}