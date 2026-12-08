import { z } from "zod";

const futureDate = z.string().datetime().refine((value) => new Date(value).getTime() > Date.now(), "Offer expiration must be in the future");

export const createOfferSchema = z.object({
    application_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid application ID"),
    salary: z.number().min(0),
    currency: z.string().regex(/^[A-Za-z]{3}$/).transform((value) => value.toUpperCase()).default("USD"),
    expires_at: futureDate.optional(),
    message: z.string().trim().max(5000).optional(),
}).strict();

export const offerDecisionSchema = z.object({
    decision: z.enum(["accepted", "declined"]),
}).strict();
