import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { CreateAssessmentInput, SubmitAssessmentInput } from "./assessments.validation.ts";
import { createAssessment, getAssessmentById, getAssessmentResult, submitAssessment } from "./assessments.service.ts";

export const createNewAssessment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const input: CreateAssessmentInput = req.body;
        const result = await createAssessment(input, {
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
            data: { assessment: result.assessment },
        });
    } catch (error) {
        next(error);
    }
};

export const getAssessment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const result = await getAssessmentById(req.params.assessmentId, {
            id: actor.id,
            role: actor.role as "admin" | "recruiter" | "candidate",
            company_id: actor.company_id,
        });

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { assessment: result.assessment },
        });
    } catch (error) {
        next(error);
    }
};

export const submitAssessmentAnswers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const input: SubmitAssessmentInput = req.body;
        const result = await submitAssessment(req.params.assessmentId, candidateId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: result.message,
            data: { result: result.result },
        });
    } catch (error) {
        next(error);
    }
};

export const getAssessmentResultById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const result = await getAssessmentResult(req.params.assessmentId, {
            id: actor.id,
            role: actor.role as "admin" | "recruiter" | "candidate",
            company_id: actor.company_id,
        });

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { result: result.result },
        });
    } catch (error) {
        next(error);
    }
};
