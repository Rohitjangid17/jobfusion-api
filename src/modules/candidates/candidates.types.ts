import type { z } from "zod";
import type { AuthenticatedUser } from "../auth/auth.types.ts";
import type { updateCandidateProfileSchema } from "./candidates.validation.ts";

export type UpdateCandidateProfileInput = z.infer<
    typeof updateCandidateProfileSchema
>;
export type CandidateActor = Pick<
    AuthenticatedUser,
    "id" | "role" | "company_id"
>;

export interface CandidateResponse {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    location: string | null;
    resume_url: string | null;
    skills: string[];
    is_active: boolean;
}
