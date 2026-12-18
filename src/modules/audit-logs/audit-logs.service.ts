import mongoose from "mongoose";
import AuditLog from "./audit-logs.model.ts";
import type { AuditLogFilter, AuditLogListResult, AuditLogDetailFailureResult, AuditLogDetailSuccessResult, AuditLogResponse } from "./audit-logs.types.ts";
import type { AuditLogListQuery } from "./audit-logs.validation.ts";

export const getAuditLogList = async (query: AuditLogListQuery): Promise<AuditLogListResult> => {
    const filter: AuditLogFilter = {};

    if (query.actor_id) filter.actor_id = query.actor_id;
    if (query.action) filter.action = query.action;
    if (query.resource_type) filter.resource_type = query.resource_type;
    if (query.resource_id) filter.resource_id = query.resource_id;

    if (query.from || query.to) {
        filter.createdAt = {};
        if (query.from) filter.createdAt.$gte = query.from;
        if (query.to) filter.createdAt.$lte = query.to;
    }

    const skip = (query.page - 1) * query.limit;
    const [logs, total] = await Promise.all([
        AuditLog.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(query.limit),
        AuditLog.countDocuments(filter),
    ]);

    return {
        success: true,
        message: "Audit logs fetched successfully",
        logs: logs.map((auditLog): AuditLogResponse => ({
            id: auditLog._id.toString(),
            actor_id: auditLog.actor_id.toString(),
            action: auditLog.action,
            resource_type: auditLog.resource_type,
            resource_id: auditLog.resource_id.toString(),
            ip_address: auditLog.ip_address,
            details: auditLog.details ?? null,
            created_at: auditLog.createdAt,
        })),
        total,
        page: query.page,
        limit: query.limit,
        statusCode: 200,
    };
};

export const getAuditLogById = async (log_id: string | string[] | undefined): Promise<AuditLogDetailSuccessResult | AuditLogDetailFailureResult> => {
    if (typeof log_id !== "string" || !mongoose.isValidObjectId(log_id)) {
        return {
            success: false,
            statusCode: 404,
            message: "Audit log not found",
            log: null,
        };
    }

    const auditLog = await AuditLog.findById(log_id);

    if (!auditLog) {
        return {
            success: false,
            statusCode: 404,
            message: "Audit log not found",
            log: null,
        };
    }

    return {
        success: true,
        message: "Audit log fetched successfully",
        log: {
            id: auditLog._id.toString(),
            actor_id: auditLog.actor_id.toString(),
            action: auditLog.action,
            resource_type: auditLog.resource_type,
            resource_id: auditLog.resource_id.toString(),
            ip_address: auditLog.ip_address,
            details: auditLog.details ?? null,
            created_at: auditLog.createdAt,
        },
        statusCode: 200,
    };
};
