import { z } from "zod";

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export const updateNotificationPreferencesSchema = z.object({
    in_app: z.boolean().optional(),
    email: z.boolean().optional(),
    push: z.boolean().optional(),
    application_updates: z.boolean().optional(),
    interview_updates: z.boolean().optional(),
    offer_updates: z.boolean().optional(),
    job_alerts: z.boolean().optional(),
    digest_frequency: z.enum(["none", "daily", "weekly"]).optional(),
    quiet_hours_start: z.string().regex(timePattern).nullable().optional(),
    quiet_hours_end: z.string().regex(timePattern).nullable().optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one preference must be provided",
});

export type UpdateNotificationPreferencesInput = z.infer<typeof updateNotificationPreferencesSchema>;
