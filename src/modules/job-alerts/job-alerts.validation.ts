import { z } from "zod";
import { EMPLOYMENT_TYPES } from "../../shared/constants/index.ts";
import { isRangeValid } from "../../shared/validation/index.ts";

export const createJobAlertSchema = z.object({
    keywords: z.string().trim().min(1).max(120).optional(),
    location: z.string().trim().min(1).max(150).optional(),
    employment_type: z.enum(EMPLOYMENT_TYPES).optional(),
    salary_min: z.coerce.number().min(0).optional(),
    salary_max: z.coerce.number().min(0).optional(),
}).strict().refine((input) => Object.values(input).some((value) => value !== undefined), {
    message: "At least one job alert criterion must be provided"
}).refine((input) => isRangeValid(input.salary_min, input.salary_max), {
    message: "Minimum salary cannot exceed maximum salary",
    path: ["salary_min"]
});

export type CreateJobAlertInput = z.infer<typeof createJobAlertSchema>;
