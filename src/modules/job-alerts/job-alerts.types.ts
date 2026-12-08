import type { z } from "zod";
import type { JobDocument } from "../jobs/jobs.model.ts";
import type { createJobAlertSchema } from "./job-alerts.validation.ts";

export type CreateJobAlertInput = z.infer<typeof createJobAlertSchema>;

export interface JobAlertResponse {
    id: string;
    keywords: string | null;
    location: string | null;
    employment_type: JobDocument["employment_type"] | null;
    salary_min: number | null;
    salary_max: number | null;
    created_at: Date;
}
