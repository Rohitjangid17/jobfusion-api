import type { InferSchemaType, Types } from "mongoose";
import type { z } from "zod";
import type { AuthenticatedUser } from "../auth/auth.types.ts";
import type { applicationSchema } from "./applications.model.ts";
import type { createApplicationSchema, updateApplicationStatusSchema, } from "./applications.validation.ts";

export type ApplicationDocument = InferSchemaType<typeof applicationSchema>;
export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationStatusInput = z.infer<typeof updateApplicationStatusSchema>;
export type ApplicationActor = Pick<AuthenticatedUser, "id" | "role" | "company_id">;

export interface ApplicationFilter {
    _id?: string | Types.ObjectId;
    candidate_id?: string | Types.ObjectId;
    job_id?: | string | Types.ObjectId | { $in: Array<string | Types.ObjectId> };
}
