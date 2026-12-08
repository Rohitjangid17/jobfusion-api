import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { CreateOnboardingInput, OnboardingActor, UpdateOnboardingTaskInput } from "./onboarding.types.ts";
import { createNewOnboarding, getSingleOnboardingById, getOnboardingList, updateOnboardingTaskById } from "./onboarding.service.ts";

export const createOnboarding = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as OnboardingActor;
        const input: CreateOnboardingInput = req.body;
        const result = await createNewOnboarding(input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Onboarding checklist created successfully",
            data: { onboarding: result.onboarding }
        });
    } catch (error) {
        next(error);
    }
};

export const getOnboardings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as OnboardingActor;
        const result = await getOnboardingList(actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Onboarding records fetched successfully",
            data: {
                onboardings: result.onboardings,
                total: result.total
            }
        });
    } catch (error) {
        next(error);
    }
};

export const getOnboardingById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const onboardingId = req.params.onboardingId;
        if (!onboardingId || Array.isArray(onboardingId)) {
            res.status(404).json({ success: false, message: "Onboarding record not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as OnboardingActor;
        const result = await getSingleOnboardingById(onboardingId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Onboarding record fetched successfully", data: { onboarding: result.onboarding } });
    } catch (error) {
        next(error);
    }
};

export const updateOnboardingTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const onboardingId = req.params.onboardingId;
        const taskId = req.params.taskId;
        if (!onboardingId || Array.isArray(onboardingId) || !taskId || Array.isArray(taskId)) {
            res.status(404).json({ success: false, message: "Onboarding task not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as OnboardingActor;
        const input: UpdateOnboardingTaskInput = req.body;
        const result = await updateOnboardingTaskById(onboardingId, taskId, input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Onboarding task updated successfully", data: { onboarding: result.onboarding } });
    } catch (error) {
        next(error);
    }
};
