import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { createApiKey, getApiKeyList, revokeApiKey, rotateApiKey, updateApiKey } from "./api-keys.service.ts";
import type { CreateApiKeyInput, UpdateApiKeyInput } from "./api-keys.validation.ts";

export const createNewApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const input: CreateApiKeyInput = req.body;
        const result = await createApiKey(ownerId, input);

        res.status(201).json({
            success: true,
            message: result.message,
            data: {
                api_key: result.api_key,
                secret: result.secret,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getApiKeys = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await getApiKeyList(ownerId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                api_keys: result.api_keys,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const updateExistingApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const input: UpdateApiKeyInput = req.body;
        const result = await updateApiKey(ownerId, req.params.keyId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { api_key: result.api_key },
        });
    } catch (error) {
        next(error);
    }
};

export const revokeExistingApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await revokeApiKey(ownerId, req.params.keyId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const rotateExistingApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await rotateApiKey(ownerId, req.params.keyId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                api_key: result.api_key,
                secret: result.secret,
            },
        });
    } catch (error) {
        next(error);
    }
};
