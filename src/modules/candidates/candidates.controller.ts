import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type {
    CandidateActor,
    UpdateCandidateProfileInput,
} from "./candidates.types.ts";
import {
    deactivateCandidate,
    getCandidateById as getCandidateRecordById,
    getCandidateList,
    getMyCandidateProfile as getMyCandidateProfileRecord,
    updateMyCandidateProfile as updateMyCandidateProfileRecord,
} from "./candidates.service.ts";

export const getCandidates = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as CandidateActor;
        const result = await getCandidateList(actor);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Candidates fetched successfully",
            data: {
                candidates: result.candidates,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getCandidateById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const candidateId = req.params.candidateId;
        if (!candidateId || Array.isArray(candidateId)) {
            res.status(404).json({ success: false, message: "Candidate not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as CandidateActor;
        const result = await getCandidateRecordById(candidateId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Candidate fetched successfully",
            data: { candidate: result.candidate },
        });
    } catch (error) {
        next(error);
    }
};

export const getMyCandidateProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = (req as AuthenticatedRequest).user;
        const result = await getMyCandidateProfileRecord(id);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Candidate profile fetched successfully",
            data: { candidate: result.candidate },
        });
    } catch (error) {
        next(error);
    }
};

export const updateMyCandidateProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = (req as AuthenticatedRequest).user;
        const input: UpdateCandidateProfileInput = req.body;
        const result = await updateMyCandidateProfileRecord(id, input);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Candidate profile updated successfully",
            data: { candidate: result.candidate },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteCandidateById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const candidateId = req.params.candidateId;
        if (!candidateId || Array.isArray(candidateId)) {
            res.status(404).json({ success: false, message: "Candidate not found" });
            return;
        }

        const result = await deactivateCandidate(candidateId);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Candidate deactivated successfully",
            data: { candidate: result.candidate },
        });
    } catch (error) {
        next(error);
    }
};
