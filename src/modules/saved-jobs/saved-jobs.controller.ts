import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { CreateSavedJobInput } from "./saved-jobs.types.ts";
import { createNewSavedJob, deleteSavedJobById, getSavedJobList } from "./saved-jobs.service.ts";

export const createSavedJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const input: CreateSavedJobInput = req.body;
        const result = await createNewSavedJob(candidateId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({ success: true, message: result.message, data: { saved_job: result.saved_job } });
    } catch (error) {
        next(error);
    }
};

export const getSavedJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await getSavedJobList(candidateId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                saved_jobs: result.saved_jobs,
                total: result.total
            }
        });
    } catch (error) {
        next(error);
    }
};

export const removeSavedJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const jobId = req.params.jobId;
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await deleteSavedJobById(candidateId, jobId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};
