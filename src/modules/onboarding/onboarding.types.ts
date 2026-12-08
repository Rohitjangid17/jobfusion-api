import type { Types } from "mongoose";
import type { z } from "zod";
import type { AuthenticatedUser } from "../auth/auth.types.ts";
import type { OnboardingDocument } from "./onboarding.model.ts";
import type { createOnboardingSchema, updateOnboardingTaskSchema } from "./onboarding.validation.ts";

export type OnboardingActor = Pick<AuthenticatedUser, "id" | "role" | "company_id">;
export type CreateOnboardingInput = z.infer<typeof createOnboardingSchema>;
export type UpdateOnboardingTaskInput = z.infer<typeof updateOnboardingTaskSchema>;

export interface OnboardingFilter {
    _id?: string | Types.ObjectId;
    candidate_id?: string | Types.ObjectId;
    company_id?: string | Types.ObjectId;
}

export interface OnboardingResponse {
    id: string;
    offer_id: string;
    candidate_id: string;
    company_id: string;
    status: OnboardingDocument["status"];
    tasks: Array<{
        id: string;
        title: string;
        completed: boolean;
        completed_at: Date | null;
    }>;
}
