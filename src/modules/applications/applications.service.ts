import mongoose from "mongoose";
import Company from "../companies/companies.model.ts";
import Job from "../jobs/jobs.model.ts";
import Notification from "../notifications/notifications.model.ts";
import Application from "./applications.model.ts";
import type { ApplicationActor, ApplicationFilter, CreateApplicationInput, UpdateApplicationStatusInput } from "./applications.types.ts";

export const createNewApplication = async (candidate_id: string, input: CreateApplicationInput) => {
    const job = await Job.findOne({ _id: input.job_id, status: "open" });

    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Open job not found"
        };
    }

    const company = await Company.findOne({ _id: job.company_id, is_active: true });

    if (!company) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Active company not found"
        };
    }

    const application = await Application.create({
        candidate_id: new mongoose.Types.ObjectId(candidate_id),
        job_id: job._id,
        ...(input.cover_letter === undefined ? {} : { cover_letter: input.cover_letter }),
        status: "submitted"
    });

    await Notification.create({
        recipient_id: job.recruiter_id,
        title: "New job application",
        message: "A candidate has applied to one of your jobs.",
        resource_type: "application",
        resource_id: application._id,
        read_at: null,
    });

    return {
        success: true as const,
        application: {
            id: application._id.toString(),
            candidate_id: application.candidate_id.toString(),
            job_id: application.job_id.toString(),
            cover_letter: application.cover_letter ?? null,
            status: application.status
        },
    };
};

export const getApplicationList = async (actor: ApplicationActor) => {
    const filter: ApplicationFilter = {};

    if (actor.role === "candidate") {
        filter.candidate_id = actor.id;
    } else if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company"
            };
        }

        const jobs = await Job.find({ company_id: actor.company_id }).select("_id");
        filter.job_id = { $in: jobs.map((job) => job._id) };
    }

    const [applications, total] = await Promise.all([Application.find(filter).sort({ createdAt: -1, _id: -1 }), Application.countDocuments(filter)]);

    return {
        success: true as const,
        applications: applications.map((application) => ({
            id: application._id.toString(),
            candidate_id: application.candidate_id.toString(),
            job_id: application.job_id.toString(),
            cover_letter: application.cover_letter ?? null,
            status: application.status,
            created_at: application.createdAt,
        })),
        total
    };
};

export const getSingleApplicationById = async (application_id: string, actor: ApplicationActor) => {
    if (!mongoose.isValidObjectId(application_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application not found"
        };
    }

    const filter: ApplicationFilter = { _id: application_id };

    if (actor.role === "candidate") {
        filter.candidate_id = actor.id;
    } else if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company"
            };
        }

        const jobs = await Job.find({ company_id: actor.company_id }).select("_id");
        filter.job_id = { $in: jobs.map((job) => job._id) };
    }

    const application = await Application.findOne(filter);

    if (!application) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application not found"
        };
    }

    await Notification.create({
        recipient_id: application.candidate_id,
        title: "Application status updated",
        message: `Your application status is now ${application.status}.`,
        resource_type: "application",
        resource_id: application._id,
        read_at: null,
    });

    return {
        success: true as const,
        application: {
            id: application._id.toString(),
            candidate_id: application.candidate_id.toString(),
            job_id: application.job_id.toString(),
            cover_letter: application.cover_letter ?? null,
            status: application.status,
            created_at: application.createdAt
        },
    };
};

export const updateApplicationStatusByApplicationId = async (application_id: string, input: UpdateApplicationStatusInput, actor: ApplicationActor) => {
    if (!mongoose.isValidObjectId(application_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application not found"
        };
    }

    const filter: ApplicationFilter = { _id: application_id };

    if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company"
            };
        }

        const jobs = await Job.find({ company_id: actor.company_id }).select("_id");
        filter.job_id = { $in: jobs.map((job) => job._id) };
    }

    const application = await Application.findOneAndUpdate(filter, { $set: { status: input.status } }, { new: true, runValidators: true });

    if (!application) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application not found"
        };
    }

    return {
        success: true as const,
        application: {
            id: application._id.toString(),
            candidate_id: application.candidate_id.toString(),
            job_id: application.job_id.toString(),
            cover_letter: application.cover_letter ?? null,
            status: application.status,
            created_at: application.createdAt
        },
    };
};

export const withdrawCandidateApplicationById = async (application_id: string, candidate_id: string) => {
    if (!mongoose.isValidObjectId(application_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application not found"
        };
    }

    const application = await Application.findOne({ _id: application_id, candidate_id: candidate_id });

    if (!application) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application not found"
        };
    }

    if (application.status === "hired" || application.status === "rejected" || application.status === "withdrawn") {
        return {
            success: false as const,
            statusCode: 409,
            message: "This application can no longer be withdrawn"
        };
    }

    application.status = "withdrawn";
    await application.save();

    return {
        success: true as const,
        application: {
            id: application._id.toString(),
            candidate_id: application.candidate_id.toString(),
            job_id: application.job_id.toString(),
            cover_letter: application.cover_letter ?? null,
            status: application.status,
            created_at: application.createdAt
        },
    };
};
