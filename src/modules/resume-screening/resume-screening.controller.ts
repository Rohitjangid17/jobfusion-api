import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { ParseResumeInput } from "./resume-screening.validation.ts";
import { getCandidateScreeningResults, parseCandidateResume, runCandidateScreening } from "./resume-screening.service.ts";

export const parseResume = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const candidateId = req.params.candidateId;
        const input: ParseResumeInput = req.body;
        const result = await parseCandidateResume(candidateId as string, input, {
            id: actor.id,
            role: actor.role as "admin" | "recruiter" | "candidate",
        });

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: result.message,
            data: { resume: result.resume },
        });
    } catch (error) {
        next(error);
    }
};

export const screenCandidates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const result = await runCandidateScreening(req.params.jobId as string, {
            id: actor.id,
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
            data: {
                results: result.results,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getScreeningResults = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user;
        const result = await getCandidateScreeningResults(req.params.jobId as string, {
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
            data: {
                results: result.results,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};
