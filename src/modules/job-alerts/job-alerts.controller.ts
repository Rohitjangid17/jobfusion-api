import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { CreateJobAlertInput } from "./job-alerts.types.ts";
import { createJobAlert, deleteJobAlert, getJobAlertList } from "./job-alerts.service.ts";

export const createJobAlertForCandidate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const input: CreateJobAlertInput = req.body;
        const result = await createJobAlert(candidateId, input);

        res.status(201).json({
            success: true,
            message: result.message,
            data: { job_alert: result.job_alert }
        });
    } catch (error) {
        next(error);
    }
};

export const getJobAlerts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await getJobAlertList(candidateId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                job_alerts: result.job_alerts,
                total: result.total
            },
        });
    } catch (error) {
        next(error);
    }
};

export const removeJobAlert = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await deleteJobAlert(candidateId, req.params.alertId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};
