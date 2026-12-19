import { z } from "zod";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

const availabilityFields = {
    date: z.string().regex(datePattern, "Date must use YYYY-MM-DD"),
    start_time: z.string().regex(timePattern, "Time must use HH:mm"),
    end_time: z.string().regex(timePattern, "Time must use HH:mm"),
    timezone: z.string().trim().min(2).max(100),
    duration_minutes: z.number().int().min(15).max(240),
};

export const createAvailabilitySchema = z.object(availabilityFields).strict()
    .refine((input) => input.start_time < input.end_time, {
        message: "Start time must be earlier than end time",
        path: ["start_time"],
    });

export const updateAvailabilitySchema = z.object({
    date: availabilityFields.date.optional(),
    start_time: availabilityFields.start_time.optional(),
    end_time: availabilityFields.end_time.optional(),
    timezone: availabilityFields.timezone.optional(),
    duration_minutes: availabilityFields.duration_minutes.optional(),
    is_active: z.boolean().optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one field must be provided",
});

export const availabilitySlotsQuerySchema = z.object({
    date: z.string().regex(datePattern, "Date must use YYYY-MM-DD"),
}).strict();

export type CreateAvailabilityInput = z.infer<typeof createAvailabilitySchema>;
export type UpdateAvailabilityInput = z.infer<typeof updateAvailabilitySchema>;
export type AvailabilitySlotsQuery = z.infer<typeof availabilitySlotsQuerySchema>;
