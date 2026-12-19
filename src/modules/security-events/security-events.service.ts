import mongoose from "mongoose";
import SecurityEvent from "./security-events.model.ts";
import type { SecurityEventResponse } from "./security-events.types.ts";

export const getSecurityEventList = async (user_id: string) => {
    const events = await SecurityEvent.find({ user_id }).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Security events fetched successfully",
        events: events.map((event): SecurityEventResponse => ({
            id: event._id.toString(),
            event_type: event.event_type,
            success: event.success,
            ip_address: event.ip_address,
            user_agent: event.user_agent,
            details: event.details ?? null,
            created_at: event.createdAt,
        })),
        total: events.length,
    };
};

export const getSecurityEventById = async (user_id: string, event_id: string | string[] | undefined) => {
    if (typeof event_id !== "string" || !mongoose.isValidObjectId(event_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Security event not found",
        };
    }

    const event = await SecurityEvent.findOne({ _id: event_id, user_id });

    if (!event) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Security event not found",
        };
    }

    return {
        success: true as const,
        message: "Security event fetched successfully",
        event: {
            id: event._id.toString(),
            event_type: event.event_type,
            success: event.success,
            ip_address: event.ip_address,
            user_agent: event.user_agent,
            details: event.details ?? null,
            created_at: event.createdAt,
        } satisfies SecurityEventResponse,
    };
};

export const clearSecurityEvents = async (user_id: string) => {
    const result = await SecurityEvent.deleteMany({ user_id });

    return {
        success: true as const,
        message: "Security events cleared successfully",
        deleted: result.deletedCount,
    };
};
