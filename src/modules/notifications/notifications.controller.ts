import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { NotificationActor } from "./notifications.types.ts";
import { getNotificationList, markAllNotificationsRead, markNotificationRead } from "./notifications.service.ts";

export const getNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as NotificationActor;
        const result = await getNotificationList(actor);

        res.status(200).json({
            success: true,
            message: "Notifications fetched successfully",
            data: {
                notifications: result.notifications,
                total: result.total,
                unread_total: result.unread_total
            }
        });
    } catch (error) {
        next(error);
    }
};

export const markNotificationAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const notificationId = req.params.notificationId;
        if (!notificationId || Array.isArray(notificationId)) {
            res.status(404).json({ success: false, message: "Notification not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as NotificationActor;
        const result = await markNotificationRead(notificationId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Notification marked as read", data: { notification: result.notification } });
    } catch (error) {
        next(error);
    }
};

export const markAllAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as NotificationActor;
        const result = await markAllNotificationsRead(actor);

        res.status(200).json({ success: true, message: result.message, data: { marked_read: result.marked_read } });
    } catch (error) {
        next(error);
    }
};
