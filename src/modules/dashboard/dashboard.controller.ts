import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { getAdminDashboard, getCandidateDashboard, getRecruiterDashboard } from "./dashboard.service.ts";
import type { AdminDashboardResult, CandidateDashboardResult, RecruiterDashboardResult } from "./dashboard.types.ts";

export const getCandidateDashboardData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result: CandidateDashboardResult = await getCandidateDashboard(candidateId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        if (!result.dashboard) {
            res.status(500).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { dashboard: result.dashboard },
        });
    } catch (error) {
        next(error);
    }
};

export const getRecruiterDashboardData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: recruiterId, company_id: companyId } = (req as AuthenticatedRequest).user;
        const result: RecruiterDashboardResult = await getRecruiterDashboard(recruiterId, companyId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { dashboard: result.dashboard },
        });
    } catch (error) {
        next(error);
    }
};

export const getAdminDashboardData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: adminId } = (req as AuthenticatedRequest).user;
        const result: AdminDashboardResult = await getAdminDashboard(adminId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { dashboard: result.dashboard },
        });
    } catch (error) {
        next(error);
    }
};
