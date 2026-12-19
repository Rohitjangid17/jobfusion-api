import mongoose from "mongoose";
import User from "../auth/auth.model.ts";
import Application from "../applications/applications.model.ts";
import SavedJob from "../saved-jobs/saved-jobs.model.ts";
import DataExportRequest from "./privacy.model.ts";
import PrivacyConsent from "./privacy-consents.model.ts";
import type { DataExportRequestResponse, PrivacyConsentsResponse } from "./privacy.types.ts";
import type { UpdatePrivacyConsentsInput } from "./privacy.validation.ts";

export const requestDataExport = async (user_id: string) => {
    const user = await User.findById(user_id);
    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    const request = await DataExportRequest.create({
        user_id: user._id,
        status: "pending",
    });

    return {
        success: true as const,
        message: "Data export request created successfully",
        request: {
            id: request._id.toString(),
            status: request.status,
            download_url: request.download_url ?? null,
            expires_at: request.expires_at ?? null,
            completed_at: request.completed_at ?? null,
            created_at: request.createdAt,
        } satisfies DataExportRequestResponse,
    };
};

export const getDataExportStatus = async (user_id: string, request_id: string | string[] | undefined) => {
    if (typeof request_id !== "string" || !mongoose.isValidObjectId(request_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Data export request not found",
        };
    }

    const request = await DataExportRequest.findOne({
        _id: request_id,
        user_id,
    });

    if (!request) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Data export request not found",
        };
    }

    return {
        success: true as const,
        message: "Data export status fetched successfully",
        request: {
            id: request._id.toString(),
            status: request.status,
            download_url: request.download_url ?? null,
            expires_at: request.expires_at ?? null,
            completed_at: request.completed_at ?? null,
            created_at: request.createdAt,
        } satisfies DataExportRequestResponse,
    };
};

export const getDataExportDownload = async (user_id: string, request_id: string | string[] | undefined) => {
    const status = await getDataExportStatus(user_id, request_id);
    if (!status.success) {
        return status;
    }

    if (status.request.status !== "ready" || !status.request.download_url) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Data export is not ready",
        };
    }

    if (status.request.expires_at && status.request.expires_at <= new Date()) {
        return {
            success: false as const,
            statusCode: 410,
            message: "Data export has expired",
        };
    }

    return {
        success: true as const,
        message: "Data export download URL fetched successfully",
        download_url: status.request.download_url,
    };
};

export const requestDataDeletion = async (user_id: string) => {
    const user = await User.findById(user_id);
    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    await Promise.all([
        Application.deleteMany({ candidate_id: user_id }),
        SavedJob.deleteMany({ candidate_id: user_id }),
    ]);

    user.is_active = false;
    await user.save();

    return {
        success: true as const,
        message: "Data deletion request submitted successfully",
    };
};

export const getPrivacyConsents = async (user_id: string) => {
    let consent = await PrivacyConsent.findOne({ user_id });

    if (!consent) {
        consent = await PrivacyConsent.create({ user_id });
    }

    return {
        success: true as const,
        message: "Privacy consents fetched successfully",
        consents: {
            analytics: consent.analytics,
            marketing: consent.marketing,
            personalization: consent.personalization,
            data_processing: consent.data_processing,
            updated_at: consent.updatedAt,
        } satisfies PrivacyConsentsResponse,
    };
};

export const updatePrivacyConsents = async (user_id: string, input: UpdatePrivacyConsentsInput) => {
    const consent = await PrivacyConsent.findOneAndUpdate(
        { user_id },
        { $set: input },
        { upsert: true, new: true, runValidators: true }
    );

    return {
        success: true as const,
        message: "Privacy consents updated successfully",
        consents: {
            analytics: consent.analytics,
            marketing: consent.marketing,
            personalization: consent.personalization,
            data_processing: consent.data_processing,
            updated_at: consent.updatedAt,
        } satisfies PrivacyConsentsResponse,
    };
};
