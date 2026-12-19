import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { sendValidationError } from "../../middleware/validate-request.middleware.ts";
import { createAvailability, deleteAvailability, getAvailabilityList, getAvailabilitySlots, updateAvailability } from "./interview-availability.service.ts";
import type { CreateAvailabilityInput, UpdateAvailabilityInput } from "./interview-availability.validation.ts";
import { availabilitySlotsQuerySchema } from "./interview-availability.validation.ts";

export const createInterviewAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: interviewerId } = (req as AuthenticatedRequest).user;
        const input: CreateAvailabilityInput = req.body;
        const result = await createAvailability(interviewerId, input);

        res.status(201).json({
            success: true,
            message: result.message,
            data: { availability: result.availability },
        });
    } catch (error) {
        next(error);
    }
};

export const getInterviewAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: interviewerId } = (req as AuthenticatedRequest).user;
        const result = await getAvailabilityList(interviewerId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                availability: result.availability,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const updateInterviewAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: interviewerId } = (req as AuthenticatedRequest).user;
        const input: UpdateAvailabilityInput = req.body;
        const result = await updateAvailability(interviewerId, req.params.availabilityId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { availability: result.availability },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteInterviewAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: interviewerId } = (req as AuthenticatedRequest).user;
        const result = await deleteAvailability(interviewerId, req.params.availabilityId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const getInterviewSlots = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: interviewerId } = (req as AuthenticatedRequest).user;
        const query = availabilitySlotsQuerySchema.safeParse(req.query);
        if (!query.success) {
            sendValidationError(res, query.error);
            return;
        }

        const result = await getAvailabilitySlots(interviewerId, query.data.date);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                slots: result.slots,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};
