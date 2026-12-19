import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import { normalizeIpAddress } from "../../shared/utils/index.ts";
import { generateRecoveryCodes, getRecoveryCodeStatus, revokeRecoveryCodes, useRecoveryCode } from "./recovery-codes.service.ts";
import type { UseRecoveryCodeInput } from "./recovery-codes.validation.ts";

export const createRecoveryCodes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await generateRecoveryCodes(userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { recovery_codes: result.recovery_codes },
        });
    } catch (error) {
        next(error);
    }
};

export const recoverWithCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: UseRecoveryCodeInput = req.body;
        const result = await useRecoveryCode(
            input,
            normalizeIpAddress(req.ip ?? req.socket.remoteAddress),
            req.get("user-agent")?.trim() || "unknown"
        );

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Recovery code verified successfully",
            data: {
                accessToken: result.accessToken,
                refreshToken: result.refreshToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getRecoveryCodesStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getRecoveryCodeStatus(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                total: result.total,
                used: result.used,
                remaining: result.remaining,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteRecoveryCodes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await revokeRecoveryCodes(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: { revoked: result.revoked },
        });
    } catch (error) {
        next(error);
    }
};
