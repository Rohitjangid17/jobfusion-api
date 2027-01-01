import mongoose from "mongoose";
import Application from "../applications/applications.model.ts";
import Job from "../jobs/jobs.model.ts";
import Offer from "../offers/offers.model.ts";
import BackgroundCheck from "./background-checks.model.ts";
import type { BackgroundCheckResponse } from "./background-checks.types.ts";
import type { CreateBackgroundCheckInput, UpdateBackgroundCheckInput } from "./background-checks.validation.ts";

export const createBackgroundCheck = async (input: CreateBackgroundCheckInput, actor: { id: string; role: "admin" | "recruiter"; company_id: string | null }) => {
    if (!mongoose.isValidObjectId(input.application_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application not found",
        };
    }

    const application = await Application.findById(input.application_id);
    if (!application || application.status !== "hired") {
        return {
            success: false as const,
            statusCode: 404,
            message: "Eligible hired application not found",
        };
    }

    const job = await Job.findById(application.job_id);
    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application job not found",
        };
    }

    if (actor.role === "recruiter" &&
        (!actor.company_id || job.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Eligible hired application not found",
        };
    }

    const offer = await Offer.findOne({
        application_id: application._id,
        status: "accepted",
        company_id: job.company_id,
    });
    if (!offer) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Accepted offer not found for this application",
        };
    }

    if (await BackgroundCheck.exists({ application_id: application._id })) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Background check already exists",
        };
    }

    const backgroundCheck = await BackgroundCheck.create({
        candidate_id: application.candidate_id,
        company_id: job.company_id,
        application_id: application._id,
        created_by: new mongoose.Types.ObjectId(actor.id),
        ...(input.provider === undefined ? {} : { provider: input.provider }),
        status: "pending",
        consent_given: false,
        ...(input.expires_at === undefined ? {} : { expires_at: new Date(input.expires_at) }),
        ...(input.notes === undefined ? {} : { notes: input.notes }),
    });

    return {
        success: true as const,
        message: "Background check created successfully",
        background_check: {
            id: backgroundCheck._id.toString(),
            candidate_id: backgroundCheck.candidate_id.toString(),
            company_id: backgroundCheck.company_id.toString(),
            application_id: backgroundCheck.application_id.toString(),
            created_by: backgroundCheck.created_by.toString(),
            provider: backgroundCheck.provider ?? null,
            status: backgroundCheck.status,
            consent_given: backgroundCheck.consent_given,
            consented_at: backgroundCheck.consented_at ?? null,
            report_url: backgroundCheck.report_url ?? null,
            expires_at: backgroundCheck.expires_at ?? null,
            notes: backgroundCheck.notes ?? null,
            created_at: backgroundCheck.createdAt,
        } satisfies BackgroundCheckResponse,
    };
};

export const getBackgroundCheckList = async (actor: { role: "admin" | "recruiter" | "candidate"; id: string; company_id: string | null }) => {
    const filter: { candidate_id?: mongoose.Types.ObjectId; company_id?: mongoose.Types.ObjectId; } = {};

    if (actor.role === "candidate") {
        filter.candidate_id = new mongoose.Types.ObjectId(actor.id);
    } else if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company",
            };
        }
        filter.company_id = new mongoose.Types.ObjectId(actor.company_id);
    }

    const checks = await BackgroundCheck.find(filter).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Background checks fetched successfully",
        background_checks: checks.map((backgroundCheck): BackgroundCheckResponse => ({
            id: backgroundCheck._id.toString(),
            candidate_id: backgroundCheck.candidate_id.toString(),
            company_id: backgroundCheck.company_id.toString(),
            application_id: backgroundCheck.application_id.toString(),
            created_by: backgroundCheck.created_by.toString(),
            provider: backgroundCheck.provider ?? null,
            status: backgroundCheck.status,
            consent_given: backgroundCheck.consent_given,
            consented_at: backgroundCheck.consented_at ?? null,
            report_url: backgroundCheck.report_url ?? null,
            expires_at: backgroundCheck.expires_at ?? null,
            notes: backgroundCheck.notes ?? null,
            created_at: backgroundCheck.createdAt,
        })),
        total: checks.length,
    };
};

export const getBackgroundCheckById = async (check_id: string | string[] | undefined, actor: { role: "admin" | "recruiter" | "candidate"; id: string; company_id: string | null }) => {
    if (typeof check_id !== "string" || !mongoose.isValidObjectId(check_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    const backgroundCheck = await BackgroundCheck.findById(check_id);
    if (!backgroundCheck) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    if (actor.role === "candidate" &&
        backgroundCheck.candidate_id.toString() !== actor.id) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    if (actor.role === "recruiter" &&
        (!actor.company_id || backgroundCheck.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    return {
        success: true as const,
        message: "Background check fetched successfully",
        background_check: {
            id: backgroundCheck._id.toString(),
            candidate_id: backgroundCheck.candidate_id.toString(),
            company_id: backgroundCheck.company_id.toString(),
            application_id: backgroundCheck.application_id.toString(),
            created_by: backgroundCheck.created_by.toString(),
            provider: backgroundCheck.provider ?? null,
            status: backgroundCheck.status,
            consent_given: backgroundCheck.consent_given,
            consented_at: backgroundCheck.consented_at ?? null,
            report_url: backgroundCheck.report_url ?? null,
            expires_at: backgroundCheck.expires_at ?? null,
            notes: backgroundCheck.notes ?? null,
            created_at: backgroundCheck.createdAt,
        } satisfies BackgroundCheckResponse,
    };
};

export const giveBackgroundCheckConsent = async (check_id: string | string[] | undefined, candidate_id: string) => {
    if (typeof check_id !== "string" || !mongoose.isValidObjectId(check_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    const backgroundCheck = await BackgroundCheck.findOne({
        _id: check_id,
        candidate_id,
    });
    if (!backgroundCheck) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    if (backgroundCheck.consent_given) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Consent is already given",
        };
    }

    backgroundCheck.consent_given = true;
    backgroundCheck.consented_at = new Date();
    if (backgroundCheck.status === "pending") {
        backgroundCheck.status = "in_progress";
    }
    await backgroundCheck.save();

    return {
        success: true as const,
        message: "Background check consent given successfully",
    };
};

export const updateBackgroundCheck = async (check_id: string | string[] | undefined, input: UpdateBackgroundCheckInput, actor: { role: "admin" | "recruiter"; company_id: string | null }) => {
    if (typeof check_id !== "string" || !mongoose.isValidObjectId(check_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    const backgroundCheck = await BackgroundCheck.findById(check_id);
    if (!backgroundCheck) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    if (actor.role === "recruiter" && (!actor.company_id || backgroundCheck.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    if (input.status !== undefined) backgroundCheck.status = input.status;
    if (input.consent_given !== undefined) {
        backgroundCheck.consent_given = input.consent_given;
        if (input.consent_given) backgroundCheck.consented_at = new Date();
    }
    if (input.provider !== undefined) backgroundCheck.provider = input.provider;
    if (input.report_url !== undefined) {
        backgroundCheck.report_url = input.report_url;
    }
    if (input.expires_at !== undefined) {
        backgroundCheck.expires_at = input.expires_at === null ? null : new Date(input.expires_at);
    }
    if (input.notes !== undefined) {
        backgroundCheck.notes = input.notes;
    }

    await backgroundCheck.save();

    return {
        success: true as const,
        message: "Background check updated successfully",
        background_check: {
            id: backgroundCheck._id.toString(),
            candidate_id: backgroundCheck.candidate_id.toString(),
            company_id: backgroundCheck.company_id.toString(),
            application_id: backgroundCheck.application_id.toString(),
            created_by: backgroundCheck.created_by.toString(),
            provider: backgroundCheck.provider ?? null,
            status: backgroundCheck.status,
            consent_given: backgroundCheck.consent_given,
            consented_at: backgroundCheck.consented_at ?? null,
            report_url: backgroundCheck.report_url ?? null,
            expires_at: backgroundCheck.expires_at ?? null,
            notes: backgroundCheck.notes ?? null,
            created_at: backgroundCheck.createdAt,
        } satisfies BackgroundCheckResponse,
    };
};

export const deleteBackgroundCheck = async (check_id: string | string[] | undefined, actor: { role: "admin" | "recruiter"; company_id: string | null }) => {
    if (typeof check_id !== "string" || !mongoose.isValidObjectId(check_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    const backgroundCheck = await BackgroundCheck.findById(check_id);
    if (!backgroundCheck) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    if (actor.role === "recruiter" && (!actor.company_id || backgroundCheck.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Background check not found",
        };
    }

    await BackgroundCheck.findByIdAndDelete(backgroundCheck._id);

    return {
        success: true as const,
        message: "Background check deleted successfully",
    };
};
