import { z } from "zod";
import { EMPLOYMENT_TYPES, JOB_STATUSES } from "../../shared/constants/index.ts";
import { isRangeValid } from "../../shared/validation/index.ts";

const jobFields = {
    title: z.string().trim().min(2, "Job title must be at least 2 characters").max(150, "Job title cannot exceed 150 characters"),
    description: z.string().trim().min(20, "Description must be at least 20 characters").max(20000, "Description cannot exceed 20000 characters"),
    location: z.string().trim().min(2, "Location must be at least 2 characters").max(150, "Location cannot exceed 150 characters"),
    employment_type: z.enum(EMPLOYMENT_TYPES),
    salary_min: z.coerce.number().min(0).optional(),
    salary_max: z.coerce.number().min(0).optional(),
    skills: z.array(z.string().trim().min(1).max(60)).max(50).default([]),
    status: z.enum(JOB_STATUSES).default("draft"),
};

const nonNegativeNumberQuery = z.string().trim().max(15).regex(/^\d+(\.\d+)?$/, "Must be a non-negative number")
    .transform(Number).pipe(z.number().finite().min(0));
const positiveIntegerQuery = (max: number) => z.string().regex(/^\d+$/, "Must be a positive integer")
    .transform(Number).pipe(z.number().int().min(1).max(max));

export const jobListQuerySchema = z.object({
    keyword: z.string().trim().min(1).max(100).optional(),
    location: z.string().trim().min(1).max(150).optional(),
    employment_type: z.enum(EMPLOYMENT_TYPES).optional(),
    salary_min: nonNegativeNumberQuery.optional(),
    salary_max: nonNegativeNumberQuery.optional(),
    page: positiveIntegerQuery(100000).default(1),
    limit: positiveIntegerQuery(100).default(10),
}).strict().refine((input) => isRangeValid(input.salary_min, input.salary_max), {
    message: "Minimum salary cannot exceed maximum salary",
    path: ["salary_min"],
});

export const createJobSchema = z.object({
    ...jobFields,
    recruiter_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid recruiter ID").optional(),
}).strict().refine((input) => isRangeValid(input.salary_min, input.salary_max), {
    message: "Minimum salary cannot exceed maximum salary",
    path: ["salary_min"],
});

export const updateJobSchema = z.object({
    title: jobFields.title.optional(),
    description: jobFields.description.optional(),
    location: jobFields.location.optional(),
    employment_type: jobFields.employment_type.optional(),
    salary_min: jobFields.salary_min,
    salary_max: jobFields.salary_max,
    skills: jobFields.skills.optional(),
    status: jobFields.status.optional(),
    recruiter_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid recruiter ID").optional(),
}).strict().refine((input) => Object.keys(input).length > 0,
    { message: "At least one field must be provided" }
).refine((input) => isRangeValid(input.salary_min, input.salary_max), {
    message: "Minimum salary cannot exceed maximum salary",
    path: ["salary_min"],
});
