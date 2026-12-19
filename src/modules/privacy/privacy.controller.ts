import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { getDataExportDownload, getDataExportStatus, getPrivacyConsents, requestDataDeletion, requestDataExport, updatePrivacyConsents } from "./privacy.service.ts";
import type { UpdatePrivacyConsentsInput } from "./privacy.validation.ts";

export const createDataExportRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await requestDataExport(userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: result.message,
            data: { request: result.request },
        });
    } catch (error) {
        next(error);
    }
};

export const getExportStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getDataExportStatus(userId, req.params.requestId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { request: result.request },
        });
    } catch (error) {
        next(error);
    }
};

export const getExportDownload = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getDataExportDownload(userId, req.params.requestId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { download_url: result.download_url },
        });
    } catch (error) {
        next(error);
    }
};

export const deletePrivacyData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await requestDataDeletion(userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const getConsents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getPrivacyConsents(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: { consents: result.consents },
        });
    } catch (error) {
        next(error);
    }
};

export const updateConsents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: UpdatePrivacyConsentsInput = req.body;
        const result = await updatePrivacyConsents(userId, input);

        res.status(200).json({
            success: true,
            message: result.message,
            data: { consents: result.consents },
        });
    } catch (error) {
        next(error);
    }
};
