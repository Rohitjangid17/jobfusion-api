import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { blockIpAddress, getAbuseEventList, getBlockedIpList, getRateLimitStatus, unblockIpAddress } from "./abuse-protection.service.ts";
import type { BlockIpInput } from "./abuse-protection.validation.ts";

export const getRateLimits = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getRateLimitStatus();
        res.status(200).json({
            success: true,
            message: result.message,
            data: { rate_limits: result.status },
        });
    } catch (error) {
        next(error);
    }
};

export const blockIp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: blockedBy } = (req as AuthenticatedRequest).user;
        const input: BlockIpInput = req.body;
        const result = await blockIpAddress(blockedBy, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: result.message,
            data: { blocked_ip: result.blocked_ip },
        });
    } catch (error) {
        next(error);
    }
};

export const unblockIp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await unblockIpAddress(req.params.ip);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const getBlockedIps = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getBlockedIpList();
        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                blocked_ips: result.blocked_ips,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getAbuseEvents = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getAbuseEventList();
        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                abuse_events: result.abuse_events,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};
