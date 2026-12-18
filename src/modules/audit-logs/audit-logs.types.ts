import type { Types } from "mongoose";
import type { AuditLogDocument } from "./audit-logs.model.ts";

export interface CreateAuditLogInput {
    actor_id: string;
    action: AuditLogDocument["action"];
    resource_type: AuditLogDocument["resource_type"];
    resource_id: string;
    ip_address: string;
    details?: Record<string, unknown>;
}

export interface AuditLogFilter {
    actor_id?: string | Types.ObjectId;
    action?: AuditLogDocument["action"];
    resource_type?: AuditLogDocument["resource_type"];
    resource_id?: string | Types.ObjectId;
    createdAt?: {
        $gte?: Date;
        $lte?: Date;
    };
}

export interface AuditLogResponse {
    id: string;
    actor_id: string;
    action: AuditLogDocument["action"];
    resource_type: AuditLogDocument["resource_type"];
    resource_id: string;
    ip_address: string;
    details: Record<string, unknown> | null;
    created_at: Date;
}

export interface AuditLogListResult {
    success: boolean;
    message: string;
    logs: AuditLogResponse[];
    total: number;
    page: number;
    limit: number;
    statusCode: number;
}

export interface AuditLogDetailSuccessResult {
    success: true;
    message: string;
    log: AuditLogResponse;
    statusCode: number;
}

export interface AuditLogDetailFailureResult {
    success: false;
    message: string;
    log: null;
    statusCode: number;
}
