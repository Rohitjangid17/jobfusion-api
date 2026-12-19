import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { createMessage, deleteMessage, getConversationList, getConversationMessages, markMessageRead } from "./messages.service.ts";
import type { CreateMessageInput } from "./messages.validation.ts";

export const sendMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: senderId } = (req as AuthenticatedRequest).user;
        const input: CreateMessageInput = req.body;
        const result = await createMessage(senderId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: result.message,
            data: { message: result.message_data },
        });
    } catch (error) {
        next(error);
    }
};

export const getConversations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getConversationList(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                conversations: result.conversations,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getConversation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getConversationMessages(userId, req.params.conversationId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                messages: result.messages,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const readMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await markMessageRead(userId, req.params.messageId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const removeMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await deleteMessage(userId, req.params.messageId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};
