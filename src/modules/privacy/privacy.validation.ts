import { z } from "zod";

export const updatePrivacyConsentsSchema = z.object({
    analytics: z.boolean().optional(),
    marketing: z.boolean().optional(),
    personalization: z.boolean().optional(),
    data_processing: z.boolean().optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one consent must be provided",
});

export type UpdatePrivacyConsentsInput = z.infer<typeof updatePrivacyConsentsSchema>;
