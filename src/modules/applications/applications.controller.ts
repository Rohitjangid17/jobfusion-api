import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { CreateApplicationInput, UpdateApplicationStatusInput } from "./applications.types.ts";
import { createNewApplication, getSingleApplicationById, getApplicationList, updateApplicationStatusByApplicationId, withdrawCandidateApplicationById } from "./applications.service.ts";

export const createApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = (req as AuthenticatedRequest).user;
        const input: CreateApplicationInput = req.body;
        const result = await createNewApplication(id, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({ success: true, message: "Application submitted successfully", data: { application: result.application } });
    } catch (error) {
        next(error);
    }
};

export const getApplications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const result = await getApplicationList(actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Applications fetched successfully", data: { applications: result.applications, total: result.total } });
    } catch (error) {
        next(error);
    }
};

export const getApplicationById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const applicationId = req.params.applicationId;
        if (!applicationId || Array.isArray(applicationId)) {
            res.status(404).json({ success: false, message: "Application not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user;
        const result = await getSingleApplicationById(applicationId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Application fetched successfully", data: { application: result.application } });
    } catch (error) {
        next(error);
    }
};

export const updateApplicationStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const applicationId = req.params.applicationId;
        if (!applicationId || Array.isArray(applicationId)) {
            res.status(404).json({ success: false, message: "Application not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user;
        const input: UpdateApplicationStatusInput = req.body;
        const result = await updateApplicationStatusByApplicationId(applicationId, input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Application status updated successfully", data: { application: result.application }, });
    } catch (error) {
        next(error);
    }
};

export const withdrawApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const applicationId = req.params.applicationId;
        if (!applicationId || Array.isArray(applicationId)) {
            res.status(404).json({ success: false, message: "Application not found" });
            return;
        }

        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await withdrawCandidateApplicationById(applicationId, candidateId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Application withdrawn successfully", data: { application: result.application } });
    } catch (error) {
        next(error);
    }
};
