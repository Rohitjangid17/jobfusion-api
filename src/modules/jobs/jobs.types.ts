import type { Types } from "mongoose";
import type { z } from "zod";
import type { AuthenticatedUser } from "../auth/auth.types.ts";
import type { JobDocument } from "./jobs.model.ts";
import type { createJobSchema, updateJobSchema } from "./jobs.validation.ts";

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
export type JobActor = Pick<AuthenticatedUser, "id" | "role" | "company_id">;

export interface JobFilter {
    _id?: string | Types.ObjectId;
    company_id?:
        | string
        | Types.ObjectId
        | { $in: Array<string | Types.ObjectId> };
    status?: JobDocument["status"];
}

export interface JobResponse {
    id: string;
    title: string;
    description: string;
    location: string;
    employment_type: string;
    salary_min: number | null;
    salary_max: number | null;
    skills: string[];
    status: string;
    company_id: string;
    recruiter_id: string;
}
