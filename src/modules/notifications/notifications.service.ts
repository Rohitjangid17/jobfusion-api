import mongoose from "mongoose";
import Notification from "./notifications.model.ts";
import type { NotificationActor, NotificationResponse } from "./notifications.types.ts";

export const getNotificationList = async (actor: NotificationActor) => {
    const notifications = await Notification.find({ recipient_id: actor.id, }).sort({ createdAt: -1, _id: -1 });
    const unreadTotal = await Notification.countDocuments({ recipient_id: actor.id, read_at: null, });

    return {
        success: true as const,
        notifications: notifications.map((notification): NotificationResponse => ({
            id: notification._id.toString(),
            title: notification.title,
            message: notification.message,
            resource_type: notification.resource_type,
            resource_id: notification.resource_id.toString(),
            read_at: notification.read_at ?? null,
            created_at: notification.createdAt,
        })),
        total: notifications.length,
        unread_total: unreadTotal,
    };
};

export const markNotificationRead = async (notification_id: string, actor: NotificationActor) => {
    if (!mongoose.isValidObjectId(notification_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Notification not found",
        };
    }

    const notification = await Notification.findOne({ _id: notification_id, recipient_id: actor.id, });
    if (!notification) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Notification not found",
        };
    }

    if (!notification.read_at) {
        notification.read_at = new Date();
        await notification.save();
    }

    return {
        success: true as const,
        notification: {
            id: notification._id.toString(),
            title: notification.title,
            message: notification.message,
            resource_type: notification.resource_type,
            resource_id: notification.resource_id.toString(),
            read_at: notification.read_at ?? null,
            created_at: notification.createdAt,
        },
    };
};

export const markAllNotificationsRead = async (actor: NotificationActor) => {
    const readAt = new Date();
    const result = await Notification.updateMany({ recipient_id: actor.id, read_at: null }, { $set: { read_at: readAt } });

    return {
        success: true as const,
        message: "Notifications marked as read",
        marked_read: result.modifiedCount,
    };
};
