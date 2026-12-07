import { z } from "zod";

export const updateCandidateProfileSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name cannot exceed 100 characters")
        .optional(),
    phone: z
        .string()
        .trim()
        .min(6, "Phone number must be at least 6 characters")
        .max(30, "Phone number cannot exceed 30 characters")
        .optional(),
    location: z
        .string()
        .trim()
        .min(2, "Location must be at least 2 characters")
        .max(150, "Location cannot exceed 150 characters")
        .optional(),
    resume_url: z
        .string()
        .trim()
        .url("Please enter a valid resume URL")
        .max(2048)
        .optional(),
    skills: z.array(z.string().trim().min(1).max(60)).max(50).optional(),
})
    .strict()
    .refine((input) => Object.keys(input).length > 0, {
        message: "At least one field must be provided",
    });
