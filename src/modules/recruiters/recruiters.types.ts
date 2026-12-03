import type { z } from "zod";
import type { createRecruiterSchema, updateRecruiterSchema } from "./recruiters.validation.ts";

export type CreateRecruiterInput = z.infer<typeof createRecruiterSchema>;
export type UpdateRecruiterInput = z.infer<typeof updateRecruiterSchema>;

export interface RecruiterResponse {
    id: string;
    name: string;
    email: string;
    role: "recruiter";
    company_id: string | null;
    is_active: boolean;
}
