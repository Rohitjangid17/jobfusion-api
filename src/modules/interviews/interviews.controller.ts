import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { BookInterviewSlotInput, CreateInterviewInput, InterviewActor, SubmitInterviewFeedbackInput, UpdateInterviewInput } from "./interviews.types.ts";
import { sendValidationError } from "../../middleware/validate-request.middleware.ts";
import { getAvailableInterviewSlotsSchema } from "./interviews.validation.ts";
import { cancelInterviewById, bookInterviewSlot, createNewInterview, getAvailableSlotsForApplication, getSingleInterviewById, getInterviewList, submitInterviewFeedbackById, updateInterviewById } from "./interviews.service.ts";

export const getAvailableSlots = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const query = getAvailableInterviewSlotsSchema.safeParse(req.query);
        if (!query.success) {
            sendValidationError(res, query.error);
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getAvailableSlotsForApplication(query.data, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Available interview slots fetched successfully",
            data: {
                slots: result.slots,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const bookInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const input: BookInterviewSlotInput = req.body;
        const result = await bookInterviewSlot(input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Interview booked successfully",
            data: { interview: result.interview },
        });
    } catch (error) {
        next(error);
    }
};

export const createInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const input: CreateInterviewInput = req.body;
        const result = await createNewInterview(input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({ success: true, message: "Interview scheduled successfully", data: { interview: result.interview } });
    } catch (error) {
        next(error);
    }
};

export const getInterviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getInterviewList(actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Interviews fetched successfully",
            data: {
                interviews: result.interviews,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getInterviewById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const interviewId = req.params.interviewId;
        if (!interviewId || Array.isArray(interviewId)) {
            res.status(404).json({ success: false, message: "Interview not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getSingleInterviewById(interviewId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Interview fetched successfully", data: { interview: result.interview } });
    } catch (error) {
        next(error);
    }
};

export const updateInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const interviewId = req.params.interviewId;
        if (!interviewId || Array.isArray(interviewId)) {
            res.status(404).json({ success: false, message: "Interview not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const input: UpdateInterviewInput = req.body;
        const result = await updateInterviewById(interviewId, input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Interview updated successfully", data: { interview: result.interview }, });
    } catch (error) {
        next(error);
    }
};

export const cancelInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const interviewId = req.params.interviewId;
        if (!interviewId || Array.isArray(interviewId)) {
            res.status(404).json({ success: false, message: "Interview not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await cancelInterviewById(interviewId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Interview cancelled successfully", data: { interview: result.interview } });
    } catch (error) {
        next(error);
    }
};

export const submitInterviewFeedback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const interviewId = req.params.interviewId;
        if (!interviewId || Array.isArray(interviewId)) {
            res.status(404).json({ success: false, message: "Interview not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const input: SubmitInterviewFeedbackInput = req.body;
        const result = await submitInterviewFeedbackById(interviewId, input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Interview feedback submitted successfully", data: { interview: result.interview } });
    } catch (error) {
        next(error);
    }
};
