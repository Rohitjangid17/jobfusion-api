import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { CandidateActor, UpdateCandidateProfileInput } from "./candidates.types.ts";
import { deactivateCandidate, getSingleCandidateById, getCandidateList, getCandidateProfileById, updateCandidateProfileById } from "./candidates.service.ts";
import { getCandidateMatchSummary } from "../jobs/jobs.service.ts";

export const getMyCandidateMatchSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const result = await getCandidateMatchSummary(candidateId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { summary: result.summary },
        });
    } catch (error) {
        next(error);
    }
};

export const getCandidates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as CandidateActor;
        const result = await getCandidateList(actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Candidates fetched successfully", data: { candidates: result.candidates, total: result.total } });
    } catch (error) {
        next(error);
    }
};

export const getCandidateById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const candidateId = req.params.candidateId;
        if (!candidateId || Array.isArray(candidateId)) {
            res.status(404).json({ success: false, message: "Candidate not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as CandidateActor;
        const result = await getSingleCandidateById(candidateId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Candidate fetched successfully", data: { candidate: result.candidate } });
    } catch (error) {
        next(error);
    }
};

export const getMyCandidateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = (req as AuthenticatedRequest).user;
        const result = await getCandidateProfileById(id);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Candidate profile fetched successfully", data: { candidate: result.candidate } });
    } catch (error) {
        next(error);
    }
};

export const updateMyCandidateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = (req as AuthenticatedRequest).user;
        const input: UpdateCandidateProfileInput = req.body;
        const result = await updateCandidateProfileById(id, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Candidate profile updated successfully", data: { candidate: result.candidate } });
    } catch (error) {
        next(error);
    }
};

export const deleteCandidateById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const candidateId = req.params.candidateId;
        if (!candidateId || Array.isArray(candidateId)) {
            res.status(404).json({ success: false, message: "Candidate not found" });
            return;
        }

        const result = await deactivateCandidate(candidateId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Candidate deactivated successfully", data: { candidate: result.candidate } });
    } catch (error) {
        next(error);
    }
};
