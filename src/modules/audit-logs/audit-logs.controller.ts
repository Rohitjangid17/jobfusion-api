import type { NextFunction, Request, Response } from "express";
import { sendValidationError } from "../../middleware/validate-request.middleware.ts";
import { getAuditLogById, getAuditLogList } from "./audit-logs.service.ts";
import { auditLogListQuerySchema } from "./audit-logs.validation.ts";

export const getAuditLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const query = auditLogListQuerySchema.safeParse(req.query);

        if (!query.success) {
            sendValidationError(res, query.error);
            return;
        }

        const result = await getAuditLogList(query.data);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                logs: result.logs,
                total: result.total,
                page: result.page,
                limit: result.limit,
                total_pages: Math.ceil(result.total / result.limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getAuditLog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getAuditLogById(req.params.logId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { log: result.log },
        });
    } catch (error) {
        next(error);
    }
};
