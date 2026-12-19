import mongoose from "mongoose";
import MessageBlock from "./message-blocks.model.ts";
import MessageReport from "./message-reports.model.ts";
import type { ReportMessageInput } from "./message-moderation.validation.ts";

export const blockMessageUser = async (blocker_id: string, blocked_id: string | string[] | undefined) => {
    if (typeof blocked_id !== "string" || !mongoose.isValidObjectId(blocked_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found",
        };
    }

    if (blocker_id === blocked_id) {
        return {
            success: false as const,
            statusCode: 400,
            message: "You cannot block yourself",
        };
    }

    if (await MessageBlock.exists({ blocker_id, blocked_id })) {
        return {
            success: false as const,
            statusCode: 409,
            message: "User is already blocked",
        };
    }

    await MessageBlock.create({
        blocker_id: new mongoose.Types.ObjectId(blocker_id),
        blocked_id: new mongoose.Types.ObjectId(blocked_id),
    });

    return {
        success: true as const,
        message: "User blocked successfully",
    };
};

export const unblockMessageUser = async (blocker_id: string, blocked_id: string | string[] | undefined) => {
    if (typeof blocked_id !== "string" || !mongoose.isValidObjectId(blocked_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Blocked user not found",
        };
    }

    const block = await MessageBlock.findOneAndDelete({ blocker_id, blocked_id });
    if (!block) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Blocked user not found",
        };
    }

    return {
        success: true as const,
        message: "User unblocked successfully",
    };
};

export const getBlockedMessageUsers = async (blocker_id: string) => {
    const blocks = await MessageBlock.find({ blocker_id }).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Blocked users fetched successfully",
        blocked_users: blocks.map((block) => ({
            id: block._id.toString(),
            blocked_id: block.blocked_id.toString(),
            created_at: block.createdAt,
        })),
        total: blocks.length,
    };
};

export const reportMessage = async (reporter_id: string, input: ReportMessageInput) => {
    if (reporter_id === input.reported_user_id) {
        return {
            success: false as const,
            statusCode: 400,
            message: "You cannot report yourself",
        };
    }

    const report = await MessageReport.create({
        reporter_id: new mongoose.Types.ObjectId(reporter_id),
        reported_user_id: new mongoose.Types.ObjectId(input.reported_user_id),
        ...(input.message_id === undefined ? {} : {
            message_id: new mongoose.Types.ObjectId(input.message_id),
        }),
        reason: input.reason,
        ...(input.details === undefined ? {} : { details: input.details }),
    });

    return {
        success: true as const,
        message: "Message reported successfully",
        report_id: report._id.toString(),
    };
};

export const getMessageModerationList = async () => {
    const reports = await MessageReport.find().sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Message moderation list fetched successfully",
        reports: reports.map((report) => ({
            id: report._id.toString(),
            reporter_id: report.reporter_id.toString(),
            reported_user_id: report.reported_user_id.toString(),
            message_id: report.message_id?.toString() ?? null,
            reason: report.reason,
            details: report.details ?? null,
            status: report.status,
            created_at: report.createdAt,
        })),
        total: reports.length,
    };
};
