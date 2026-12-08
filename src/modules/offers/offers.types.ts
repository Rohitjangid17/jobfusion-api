import type { Types } from "mongoose";
import type { z } from "zod";
import type { AuthenticatedUser } from "../auth/auth.types.ts";
import type { OfferDocument } from "./offers.model.ts";
import type { createOfferSchema, offerDecisionSchema } from "./offers.validation.ts";

export type OfferActor = Pick<AuthenticatedUser, "id" | "role" | "company_id">;
export type CreateOfferInput = z.infer<typeof createOfferSchema>;
export type OfferDecisionInput = z.infer<typeof offerDecisionSchema>;

export interface OfferFilter {
    _id?: string | Types.ObjectId;
    candidate_id?: string | Types.ObjectId;
    company_id?: string | Types.ObjectId;
}

export interface OfferResponse {
    id: string;
    application_id: string;
    candidate_id: string;
    company_id: string;
    salary: number;
    currency: string;
    expires_at: Date | null;
    message: string | null;
    status: OfferDocument["status"];
    responded_at: Date | null;
}
