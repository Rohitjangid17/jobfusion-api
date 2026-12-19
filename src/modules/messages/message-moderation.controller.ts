import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { blockMessageUser, getBlockedMessageUsers, getMessageModerationList, reportMessage, unblockMessageUser } from "./message-moderation.service.ts";
import type { ReportMessageInput } from "./message-moderation.validation.ts";

export const blockUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: blockerId } = (req as AuthenticatedRequest).user;
        const result = await blockMessageUser(blockerId, req.params.userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const unblockUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: blockerId } = (req as AuthenticatedRequest).user;
        const result = await unblockMessageUser(blockerId, req.params.userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const getBlockedUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: blockerId } = (req as AuthenticatedRequest).user;
        const result = await getBlockedMessageUsers(blockerId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                blocked_users: result.blocked_users,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const reportMessageUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: reporterId } = (req as AuthenticatedRequest).user;
        const input: ReportMessageInput = req.body;
        const result = await reportMessage(reporterId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: result.message,
            data: { report_id: result.report_id },
        });
    } catch (error) {
        next(error);
    }
};

export const getModerationList = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getMessageModerationList();

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                reports: result.reports,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};
