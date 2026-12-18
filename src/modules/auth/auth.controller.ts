
import type { Request, Response, NextFunction } from "express";
import { changeUserPassword, createPasswordReset, deactivateUserAccount, deleteUserAccount, getAuthSessionList, getCurrentUser, loginUser, logoutAuthSession, refreshAuthSession, registerUser, resetUserPassword, revokeAuthSession } from "./auth.service.ts";
import type { AuthenticatedRequest } from "./auth.types.ts";
import type { ChangePasswordInput, ConfirmPasswordInput, ForgotPasswordInput, LoginInput, RefreshTokenInput, RegisterInput, ResetPasswordInput } from "./auth.validation.ts";
import { normalizeIpAddress } from "../../shared/utils/index.ts";

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: RegisterInput = req.body;
        const result = await registerUser(input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Registration successful",
            data: {
                user: result.user,
                accessToken: result.accessToken
            },
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: LoginInput = req.body;
        const result = await loginUser(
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
            message: "Login successful",
            data: {
                user: result.user,
                accessToken: result.accessToken,
                refreshToken: result.refreshToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: RefreshTokenInput = req.body;
        const result = await refreshAuthSession(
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
            message: "Session refreshed successfully",
            data: {
                user: result.user,
                accessToken: result.accessToken,
                refreshToken: result.refreshToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: RefreshTokenInput = req.body;
        const result = await logoutAuthSession(input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const getSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getAuthSessionList(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                sessions: result.sessions,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const revokeSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await revokeAuthSession(userId, req.params.sessionId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authenticatedReq = req as AuthenticatedRequest;

        const result = await getCurrentUser(authenticatedReq.user.id);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "User fetched successfully",
            data: {
                user: result.user,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: ChangePasswordInput = req.body;
        const result = await changeUserPassword(userId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: ForgotPasswordInput = req.body;
        const result = await createPasswordReset(input);

        res.status(200).json({
            success: true,
            message: result.message,
            ...(result.reset_token === undefined ? {} : { data: { reset_token: result.reset_token } }),
        });
    } catch (error) {
        next(error);
    }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: ResetPasswordInput = req.body;
        const result = await resetUserPassword(input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const deactivateAccount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: ConfirmPasswordInput = req.body;
        const result = await deactivateUserAccount(userId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const deleteAccount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: ConfirmPasswordInput = req.body;
        const result = await deleteUserAccount(userId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};