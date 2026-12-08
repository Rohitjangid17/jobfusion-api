import mongoose from "mongoose";
import Application from "../applications/applications.model.ts";
import Company from "../companies/companies.model.ts";
import Job from "../jobs/jobs.model.ts";
import Notification from "../notifications/notifications.model.ts";
import Offer from "./offers.model.ts";
import type { CreateOfferInput, OfferActor, OfferDecisionInput, OfferFilter, OfferResponse } from "./offers.types.ts";

export const createNewOffer = async (input: CreateOfferInput, actor: OfferActor) => {
    if (!mongoose.isValidObjectId(input.application_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application not found"
        };
    }

    const application = await Application.findById(input.application_id);

    if (!application || application.status !== "shortlisted") {
        return {
            success: false as const,
            statusCode: 409,
            message: "An offer can only be created for a shortlisted application"
        };
    }

    const job = await Job.findById(application.job_id);
    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application job not found"
        };
    }

    if (actor.role === "recruiter" && (!actor.company_id || job.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Shortlisted application not found"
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

    if (await Offer.exists({ application_id: application._id })) {
        return {
            success: false as const,
            statusCode: 409,
            message: "An offer already exists for this application"
        };
    }

    const offer = await Offer.create({
        application_id: application._id,
        candidate_id: application.candidate_id,
        company_id: job.company_id,
        created_by: new mongoose.Types.ObjectId(actor.id),
        salary: input.salary,
        currency: input.currency,
        ...(input.expires_at === undefined ? {} : { expires_at: new Date(input.expires_at) }),
        ...(input.message === undefined ? {} : { message: input.message }),
        status: "sent"
    });

    await Notification.create({
        recipient_id: offer.candidate_id,
        title: "You received a job offer",
        message: `A company has sent you an offer in ${offer.currency}.`,
        resource_type: "offer",
        resource_id: offer._id,
        read_at: null,
    });

    return {
        success: true as const,
        offer: {
            id: offer._id.toString(),
            application_id: offer.application_id.toString(),
            candidate_id: offer.candidate_id.toString(),
            company_id: offer.company_id.toString(),
            salary: offer.salary,
            currency: offer.currency,
            expires_at: offer.expires_at ?? null,
            message: offer.message ?? null,
            status: offer.status,
            responded_at: offer.responded_at ?? null,
        },
    };
};

export const getOfferList = async (actor: OfferActor) => {
    const filter: OfferFilter = {};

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
        filter.company_id = actor.company_id;
    }

    const offers = await Offer.find(filter).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        offers: offers.map((offer): OfferResponse => ({
            id: offer._id.toString(),
            application_id: offer.application_id.toString(),
            candidate_id: offer.candidate_id.toString(),
            company_id: offer.company_id.toString(),
            salary: offer.salary,
            currency: offer.currency,
            expires_at: offer.expires_at ?? null,
            message: offer.message ?? null,
            status: offer.status,
            responded_at: offer.responded_at ?? null,
        })),
        total: offers.length
    };
};

export const getSingleOfferById = async (offer_id: string, actor: OfferActor) => {
    if (!mongoose.isValidObjectId(offer_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Offer not found"
        };
    }

    const filter: OfferFilter = { _id: offer_id };
    if (actor.role === "candidate") {
        filter.candidate_id = actor.id;
    } else if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Offer not found"
            };
        }
        filter.company_id = actor.company_id;
    }

    const offer = await Offer.findOne(filter);
    if (!offer) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Offer not found"
        };
    }

    return {
        success: true as const,
        offer: {
            id: offer._id.toString(),
            application_id: offer.application_id.toString(),
            candidate_id: offer.candidate_id.toString(),
            company_id: offer.company_id.toString(),
            salary: offer.salary,
            currency: offer.currency,
            expires_at: offer.expires_at ?? null,
            message: offer.message ?? null,
            status: offer.status,
            responded_at: offer.responded_at ?? null,
        },
    };
};

export const decideOfferById = async (offer_id: string, input: OfferDecisionInput, candidateId: string) => {
    if (!mongoose.isValidObjectId(offer_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Offer not found"
        };
    }

    const offer = await Offer.findOne({ _id: offer_id, candidate_id: candidateId, });
    if (!offer) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Offer not found"
        };
    }

    if (offer.status !== "sent") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Only sent offers can be accepted or declined"
        };
    }

    if (offer.expires_at && offer.expires_at.getTime() <= Date.now()) {
        return {
            success: false as const,
            statusCode: 409,
            message: "This offer has expired"
        };
    }

    offer.status = input.decision;
    offer.responded_at = new Date();
    await offer.save();

    if (input.decision === "accepted") {
        const application = await Application.findById(offer.application_id);
        if (!application) {
            throw new Error("Offer references a missing application");
        }
        application.status = "hired";
        await application.save();
    }

    await Notification.create({
        recipient_id: offer.created_by,
        title: "Candidate responded to an offer",
        message: `The candidate ${input.decision} the job offer.`,
        resource_type: "offer",
        resource_id: offer._id,
        read_at: null,
    });

    return {
        success: true as const,
        offer: {
            id: offer._id.toString(),
            application_id: offer.application_id.toString(),
            candidate_id: offer.candidate_id.toString(),
            company_id: offer.company_id.toString(),
            salary: offer.salary,
            currency: offer.currency,
            expires_at: offer.expires_at ?? null,
            message: offer.message ?? null,
            status: offer.status,
            responded_at: offer.responded_at ?? null
        },
    };
};

export const withdrawOfferById = async (offer_id: string, actor: OfferActor) => {
    if (!mongoose.isValidObjectId(offer_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Offer not found"
        };
    }

    const filter: OfferFilter = { _id: offer_id };
    if (actor.role === "candidate") {
        filter.candidate_id = actor.id;
    } else if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Offer not found"
            };
        }
        filter.company_id = actor.company_id;
    }

    const offer = await Offer.findOne(filter);
    if (!offer) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Offer not found"
        };
    }

    if (offer.status !== "sent") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Only sent offers can be withdrawn"
        };
    }

    offer.status = "withdrawn";
    await offer.save();

    await Notification.create({
        recipient_id: offer.candidate_id,
        title: "Offer withdrawn",
        message: "A company has withdrawn your job offer.",
        resource_type: "offer",
        resource_id: offer._id,
        read_at: null,
    });

    return {
        success: true as const,
        offer: {
            id: offer._id.toString(),
            application_id: offer.application_id.toString(),
            candidate_id: offer.candidate_id.toString(),
            company_id: offer.company_id.toString(),
            salary: offer.salary,
            currency: offer.currency,
            expires_at: offer.expires_at ?? null,
            message: offer.message ?? null,
            status: offer.status,
            responded_at: offer.responded_at ?? null
        },
    };
};
