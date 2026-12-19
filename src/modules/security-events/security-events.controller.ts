import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { clearSecurityEvents, getSecurityEventById, getSecurityEventList } from "./security-events.service.ts";

export const getSecurityEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getSecurityEventList(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: { events: result.events, total: result.total },
        });
    } catch (error) {
        next(error);
    }
};

export const getSecurityEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getSecurityEventById(userId, req.params.eventId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { event: result.event },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteSecurityEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await clearSecurityEvents(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: { deleted: result.deleted },
        });
    } catch (error) {
        next(error);
    }
};
