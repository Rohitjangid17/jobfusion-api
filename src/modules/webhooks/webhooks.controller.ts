import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { createWebhook, deleteWebhook, getWebhookDeliveries, getWebhookList, testWebhook, updateWebhook } from "./webhooks.service.ts";
import type { CreateWebhookInput, UpdateWebhookInput } from "./webhooks.validation.ts";

export const createNewWebhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const input: CreateWebhookInput = req.body;
        const result = await createWebhook(ownerId, input);

        res.status(201).json({
            success: true,
            message: result.message,
            data: {
                webhook: result.webhook,
                secret: result.secret,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getWebhooks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await getWebhookList(ownerId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: { webhooks: result.webhooks, total: result.total },
        });
    } catch (error) {
        next(error);
    }
};

export const updateExistingWebhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const input: UpdateWebhookInput = req.body;
        const result = await updateWebhook(ownerId, req.params.webhookId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { webhook: result.webhook },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteExistingWebhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await deleteWebhook(ownerId, req.params.webhookId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const testExistingWebhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await testWebhook(ownerId, req.params.webhookId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { delivery: result.delivery },
        });
    } catch (error) {
        next(error);
    }
};

export const getExistingWebhookDeliveries = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: ownerId } = (req as AuthenticatedRequest).user;
        const result = await getWebhookDeliveries(ownerId, req.params.webhookId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                deliveries: result.deliveries,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};
