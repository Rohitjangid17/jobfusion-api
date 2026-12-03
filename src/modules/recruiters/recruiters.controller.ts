import type { Request, Response, NextFunction } from "express";
import type { CreateRecruiterInput, UpdateRecruiterInput } from "./recruiters.types.ts";
import { addNewRecruiter, deleteRecruiter, getSingleRecruiterById, getRecruiterList, updateRecruiter } from "./recruiters.service.ts";

export const createRecruiter = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: CreateRecruiterInput = req.body;
        const result = await addNewRecruiter(input);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Recruiter created successfully",
            data: {
                recruiter: result.recruiter,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getRecruiters = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getRecruiterList();

        res.status(200).json({
            success: true,
            message: "Recruiters fetched successfully",
            data: {
                recruiters: result.recruiters,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getRecruiterById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const recruiterId = req.params.recruiterId;
        if (!recruiterId || Array.isArray(recruiterId)) {
            res.status(404).json({
                success: false,
                message: "Recruiter not found",
            });
            return;
        }

        const result = await getSingleRecruiterById(recruiterId);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Recruiter fetched successfully",
            data: {
                recruiter: result.recruiter,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const updateRecruiterById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const recruiterId = req.params.recruiterId;
        if (!recruiterId || Array.isArray(recruiterId)) {
            res.status(404).json({
                success: false,
                message: "Recruiter not found",
            });
            return;
        }

        const input: UpdateRecruiterInput = req.body;
        const result = await updateRecruiter(recruiterId, input);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Recruiter updated successfully",
            data: {
                recruiter: result.recruiter,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteRecruiterById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const recruiterId = req.params.recruiterId;
        if (!recruiterId || Array.isArray(recruiterId)) {
            res.status(404).json({
                success: false,
                message: "Recruiter not found",
            });
            return;
        }

        const result = await deleteRecruiter(recruiterId);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Recruiter deactivated successfully",
            data: {
                recruiter: result.recruiter,
            },
        });
    } catch (error) {
        next(error);
    }
};
