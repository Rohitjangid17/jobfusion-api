import { z } from "zod";
import { AUDIT_ACTIONS, AUDIT_RESOURCE_TYPES } from "../../shared/constants/index.ts";

const positiveIntegerQuery = (max: number) => z.string().regex(/^\d+$/, "Must be a positive integer").transform(Number).pipe(z.number().int().min(1).max(max));

const isoDateQuery = z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Must be a valid ISO date").transform((value) => new Date(value));

export const auditLogListQuerySchema = z.object({
    actor_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid actor ID").optional(),
    action: z.enum(AUDIT_ACTIONS).optional(),
    resource_type: z.enum(AUDIT_RESOURCE_TYPES).optional(),
    resource_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid resource ID").optional(),
    from: isoDateQuery.optional(),
    to: isoDateQuery.optional(),
    page: positiveIntegerQuery(100000).default(1),
    limit: positiveIntegerQuery(100).default(10),
}).strict().refine((input) => input.from === undefined || input.to === undefined || input.from <= input.to,
    {
        message: "From date cannot be later than to date",
        path: ["from"],
    }
);

export type AuditLogListQuery = z.infer<typeof auditLogListQuerySchema>;
