import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { createMedia, createPresignedMedia, deleteMedia, getMediaById, getMediaList } from "./media.service.ts";
import type { PresignMediaInput, UploadMediaInput } from "./media.validation.ts";

export const uploadMedia = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const input: UploadMediaInput = req.body;

        if (!req.file) {
            res.status(400).json({ success: false, message: "File is required" });
            return;
        }

        const result = await createMedia(ownerId, input, req.file);

        res.status(201).json({
            success: true,
            message: result.message,
            data: { media: result.media },
        });
    } catch (error) {
        next(error);
    }
};

export const presignMedia = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const input: PresignMediaInput = req.body;
        const result = await createPresignedMedia(ownerId, input);

        res.status(201).json({
            success: true,
            message: result.message,
            data: {
                media: result.media,
                upload_url: result.upload_url,
                upload_id: result.upload_id,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getMedia = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await getMediaList(ownerId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                media: result.media,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getMediaFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await getMediaById(ownerId, req.params.fileId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { media: result.media },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteMediaFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await deleteMedia(ownerId, req.params.fileId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};
