import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { CreateJobInput, UpdateJobInput } from "./jobs.types.ts";
import { closeJob, createNewJob, getJobMatchExplanation, getSingleJobById, getJobList, getJobRecommendations, updateJob } from "./jobs.service.ts";
import { jobListQuerySchema } from "./jobs.validation.ts";
import { sendValidationError } from "../../middleware/validate-request.middleware.ts";

export const createJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const input: CreateJobInput = req.body;
        const result = await createNewJob(input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message, });
            return;
        }

        res.status(201).json({ success: true, message: "Job created successfully", data: { job: result.job } });
    } catch (error) {
        next(error);
    }
};

export const getJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const query = jobListQuerySchema.safeParse(req.query);

        if (!query.success) {
            sendValidationError(res, query.error);
            return;
        }

        const result = await getJobList(actor, query.data);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Jobs fetched successfully",
            data: {
                jobs: result.jobs,
                total: result.total,
                page: result.page,
                limit: result.limit,
                total_pages: Math.ceil(result.total / result.limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getRecommendedJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await getJobRecommendations(candidateId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                jobs: result.jobs,
                total: result.total
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getJobMatchExplanationById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await getJobMatchExplanation(candidateId, req.params.jobId as string);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { explanation: result.explanation },
        });
    } catch (error) {
        next(error);
    }
};

export const regenerateJobMatchExplanation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await getJobMatchExplanation(candidateId, req.params.jobId as string, true);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { explanation: result.explanation },
        });
    } catch (error) {
        next(error);
    }
};

export const getJobById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const jobId = req.params.jobId;
        if (!jobId || Array.isArray(jobId)) {
            res.status(404).json({ success: false, message: "Job not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user;
        const result = await getSingleJobById(jobId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Job fetched successfully", data: { job: result.job } });
    } catch (error) {
        next(error);
    }
};

export const updateJobById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const jobId = req.params.jobId;
        if (!jobId || Array.isArray(jobId)) {
            res.status(404).json({ success: false, message: "Job not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user;
        const input: UpdateJobInput = req.body;
        const result = await updateJob(jobId, input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Job updated successfully", data: { job: result.job } });
    } catch (error) {
        next(error);
    }
};

export const deleteJobById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const jobId = req.params.jobId;
        if (!jobId || Array.isArray(jobId)) {
            res.status(404).json({ success: false, message: "Job not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user;
        const result = await closeJob(jobId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Job closed successfully", data: { job: result.job } });
    } catch (error) {
        next(error);
    }
};
