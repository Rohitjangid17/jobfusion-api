import mongoose from "mongoose";
import Offer from "../offers/offers.model.ts";
import Notification from "../notifications/notifications.model.ts";
import Onboarding from "./onboarding.model.ts";
import type { CreateOnboardingInput, OnboardingActor, OnboardingFilter, OnboardingResponse, UpdateOnboardingTaskInput } from "./onboarding.types.ts";

export const createNewOnboarding = async (input: CreateOnboardingInput, actor: OnboardingActor) => {
    if (!mongoose.isValidObjectId(input.offer_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Accepted offer not found"
        };
    }

    const offer = await Offer.findById(input.offer_id);
    if (!offer || offer.status !== "accepted") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Onboarding can only be created for an accepted offer"
        };
    }

    if (actor.role === "recruiter" && (!actor.company_id || offer.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Accepted offer not found"
        };
    }

    if (await Onboarding.exists({ offer_id: offer._id })) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Onboarding already exists for this offer"
        };
    }

    const onboarding = await Onboarding.create({
        offer_id: offer._id,
        candidate_id: offer.candidate_id,
        company_id: offer.company_id,
        status: "in_progress",
        tasks: input.tasks.map(({ title }) => ({
            title,
            completed: false,
            completed_at: null
        }))
    });

    await Notification.create({
        recipient_id: onboarding.candidate_id,
        title: "Onboarding checklist ready",
        message: "Your onboarding checklist is available.",
        resource_type: "onboarding",
        resource_id: onboarding._id,
        read_at: null,
    });

    return {
        success: true as const,
        onboarding: {
            id: onboarding._id.toString(),
            offer_id: onboarding.offer_id.toString(),
            candidate_id: onboarding.candidate_id.toString(),
            company_id: onboarding.company_id.toString(),
            status: onboarding.status,
            tasks: onboarding.tasks.map((task): OnboardingResponse["tasks"][number] => ({
                id: task._id.toString(),
                title: task.title,
                completed: task.completed,
                completed_at: task.completed_at ?? null,
            })),
        },
    };
};

export const getOnboardingList = async (actor: OnboardingActor) => {
    const filter: OnboardingFilter = {};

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

    const records = await Onboarding.find(filter).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        onboardings: records.map((onboarding): OnboardingResponse => ({
            id: onboarding._id.toString(),
            offer_id: onboarding.offer_id.toString(),
            candidate_id: onboarding.candidate_id.toString(),
            company_id: onboarding.company_id.toString(),
            status: onboarding.status,
            tasks: onboarding.tasks.map((task): OnboardingResponse["tasks"][number] => ({
                id: task._id.toString(),
                title: task.title,
                completed: task.completed,
                completed_at: task.completed_at ?? null,
            })),
        })),
        total: records.length,
    };
};

export const getSingleOnboardingById = async (onboarding_id: string, actor: OnboardingActor) => {
    if (!mongoose.isValidObjectId(onboarding_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Onboarding record not found"
        };
    }

    const filter: OnboardingFilter = { _id: onboarding_id };
    if (actor.role === "candidate") {
        filter.candidate_id = actor.id;
    } else if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Onboarding record not found"
            };
        }
        filter.company_id = actor.company_id;
    }

    const onboarding = await Onboarding.findOne(filter);
    if (!onboarding) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Onboarding record not found"
        };
    }

    return {
        success: true as const,
        onboarding: {
            id: onboarding._id.toString(),
            offer_id: onboarding.offer_id.toString(),
            candidate_id: onboarding.candidate_id.toString(),
            company_id: onboarding.company_id.toString(),
            status: onboarding.status,
            tasks: onboarding.tasks.map((task): OnboardingResponse["tasks"][number] => ({
                id: task._id.toString(),
                title: task.title,
                completed: task.completed,
                completed_at: task.completed_at ?? null,
            })),
        },
    };
};

export const updateOnboardingTaskById = async (onboarding_id: string, task_id: string, input: UpdateOnboardingTaskInput, actor: OnboardingActor) => {
    if (!mongoose.isValidObjectId(onboarding_id) || !mongoose.isValidObjectId(task_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Onboarding task not found"
        };
    }

    const filter: OnboardingFilter = { _id: onboarding_id };
    if (actor.role === "candidate") {
        filter.candidate_id = actor.id;
    } else if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Onboarding task not found"
            };
        }
        filter.company_id = actor.company_id;
    }

    const onboarding = await Onboarding.findOne(filter);
    if (!onboarding) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Onboarding task not found"
        };
    }

    const task = onboarding.tasks.find((item) => item._id.toString() === task_id);
    if (!task) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Onboarding task not found"
        };
    }

    const wasCompleted = task.completed;
    task.completed = input.completed;
    task.completed_at = input.completed ? new Date() : null;
    onboarding.status = onboarding.tasks.every((item) => item.completed) ? "completed" : "in_progress";
    await onboarding.save();

    if (actor.role === "candidate" && input.completed && !wasCompleted) {
        const offer = await Offer.findById(onboarding.offer_id);
        if (!offer) {
            throw new Error("Onboarding references a missing offer");
        }

        if (offer.created_by.toString() !== actor.id) {
            await Notification.create({
                recipient_id: offer.created_by,
                title: "Onboarding task completed",
                message: "The candidate completed an onboarding checklist task.",
                resource_type: "onboarding",
                resource_id: onboarding._id,
                read_at: null,
            });
        }
    }

    return {
        success: true as const,
        onboarding: {
            id: onboarding._id.toString(),
            offer_id: onboarding.offer_id.toString(),
            candidate_id: onboarding.candidate_id.toString(),
            company_id: onboarding.company_id.toString(),
            status: onboarding.status,
            tasks: onboarding.tasks.map((task): OnboardingResponse["tasks"][number] => ({
                id: task._id.toString(),
                title: task.title,
                completed: task.completed,
                completed_at: task.completed_at ?? null,
            })),
        },
    };
};
