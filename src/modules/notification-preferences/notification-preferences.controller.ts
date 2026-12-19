import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { getNotificationPreferences, resetNotificationPreferences, updateNotificationPreferences } from "./notification-preferences.service.ts";
import type { UpdateNotificationPreferencesInput } from "./notification-preferences.validation.ts";

export const getPreferences = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getNotificationPreferences(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: { preferences: result.preferences },
        });
    } catch (error) {
        next(error);
    }
};

export const updatePreferences = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: UpdateNotificationPreferencesInput = req.body;
        const result = await updateNotificationPreferences(userId, input);

        res.status(200).json({
            success: true,
            message: result.message,
            data: { preferences: result.preferences },
        });
    } catch (error) {
        next(error);
    }
};

export const resetPreferences = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await resetNotificationPreferences(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: { preferences: result.preferences },
        });
    } catch (error) {
        next(error);
    }
};
