import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { CreateBackgroundCheckInput, UpdateBackgroundCheckInput } from "./background-checks.validation.ts";
import { createBackgroundCheck, deleteBackgroundCheck, getBackgroundCheckById, getBackgroundCheckList, giveBackgroundCheckConsent, updateBackgroundCheck } from "./background-checks.service.ts";

export const createNewBackgroundCheck = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const input: CreateBackgroundCheckInput = req.body;
        const result = await createBackgroundCheck(input, {
            id: actor.id,
            role: actor.role as "admin" | "recruiter",
            company_id: actor.company_id,
        });

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: result.message,
            data: { background_check: result.background_check },
        });
    } catch (error) {
        next(error);
    }
};

export const getBackgroundChecks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const result = await getBackgroundCheckList({
            role: actor.role as "admin" | "recruiter" | "candidate",
            id: actor.id,
            company_id: actor.company_id,
        });

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                background_checks: result.background_checks,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getBackgroundCheck = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const result = await getBackgroundCheckById(req.params.checkId, {
            role: actor.role as "admin" | "recruiter" | "candidate",
            id: actor.id,
            company_id: actor.company_id,
        });

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { background_check: result.background_check },
        });
    } catch (error) {
        next(error);
    }
};

export const giveConsent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await giveBackgroundCheckConsent(req.params.checkId, candidateId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const updateExistingBackgroundCheck = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const input: UpdateBackgroundCheckInput = req.body;
        const result = await updateBackgroundCheck(req.params.checkId, input, {
            role: actor.role as "admin" | "recruiter",
            company_id: actor.company_id,
        });

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { background_check: result.background_check },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteExistingBackgroundCheck = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const result = await deleteBackgroundCheck(req.params.checkId, {
            role: actor.role as "admin" | "recruiter",
            company_id: actor.company_id,
        });

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};
