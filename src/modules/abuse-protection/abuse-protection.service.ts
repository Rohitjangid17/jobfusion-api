import mongoose from "mongoose";
import BlockedIp from "./abuse-protection.model.ts";
import AbuseEvent from "./abuse-events.model.ts";
import type { AbuseEventResponse, BlockedIpResponse } from "./abuse-protection.types.ts";
import type { BlockIpInput } from "./abuse-protection.validation.ts";

export const getRateLimitStatus = async () => {
    return {
        success: true as const,
        message: "Rate limit status fetched successfully",
        status: {
            auth_login: {
                window_seconds: 900,
                max_requests: 10,
            },
            api: {
                window_seconds: 60,
                max_requests: 100,
            },
            enabled: true,
        },
    };
};

export const blockIpAddress = async (blocked_by: string, input: BlockIpInput) => {
    const existing = await BlockedIp.findOne({ ip_address: input.ip_address });

    if (existing) {
        return {
            success: false as const,
            statusCode: 409,
            message: "IP address is already blocked",
        };
    }

    const blockedIp = await BlockedIp.create({
        ip_address: input.ip_address,
        reason: input.reason,
        blocked_by: new mongoose.Types.ObjectId(blocked_by),
        ...(input.expires_at === undefined ? {} : { expires_at: new Date(input.expires_at) }),
    });

    return {
        success: true as const,
        message: "IP address blocked successfully",
        blocked_ip: {
            id: blockedIp._id.toString(),
            ip_address: blockedIp.ip_address,
            reason: blockedIp.reason,
            blocked_by: blockedIp.blocked_by.toString(),
            expires_at: blockedIp.expires_at ?? null,
            created_at: blockedIp.createdAt,
        } satisfies BlockedIpResponse,
    };
};

export const unblockIpAddress = async (ip_address: string | string[] | undefined) => {
    if (typeof ip_address !== "string" || !ip_address.trim()) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Blocked IP not found",
        };
    }

    const blockedIp = await BlockedIp.findOneAndDelete({ ip_address });
    if (!blockedIp) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Blocked IP not found",
        };
    }

    return {
        success: true as const,
        message: "IP address unblocked successfully",
    };
};

export const getBlockedIpList = async () => {
    const blockedIps = await BlockedIp.find().sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Blocked IPs fetched successfully",
        blocked_ips: blockedIps.map((blockedIp): BlockedIpResponse => ({
            id: blockedIp._id.toString(),
            ip_address: blockedIp.ip_address,
            reason: blockedIp.reason,
            blocked_by: blockedIp.blocked_by.toString(),
            expires_at: blockedIp.expires_at ?? null,
            created_at: blockedIp.createdAt,
        })),
        total: blockedIps.length,
    };
};

export const getAbuseEventList = async () => {
    const abuseEvents = await AbuseEvent.find()
        .sort({ createdAt: -1, _id: -1 })
        .limit(100);

    return {
        success: true as const,
        message: "Abuse events fetched successfully",
        abuse_events: abuseEvents.map((event): AbuseEventResponse => ({
            id: event._id.toString(),
            ip_address: event.ip_address,
            event_type: event.event_type,
            details: event.details ?? null,
            created_at: event.createdAt,
        })),
        total: abuseEvents.length,
    };
};
