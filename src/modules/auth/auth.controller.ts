import type { Request, Response, NextFunction } from "express";
import { changeUserPassword, createPasswordReset, deactivateUserAccount, deleteUserAccount, disableTwoFactor, enableTwoFactor, getAuthDeviceList, getAuthSessionList, getCurrentUser, getEmailChangeStatusByUserId, getEmailVerificationStatus, loginUser, logoutAuthSession, refreshAuthSession, registerUser, requestEmailChange, resetUserPassword, revokeAuthSession, revokeAuthDevice, revokeOtherAuthDevices, sendEmailVerification, setupTwoFactor, trustAuthDevice, verifiedEmailChange, verifyTwoFactorLogin, verifyUserEmail } from "./auth.service.ts";
import type { AuthenticatedRequest } from "./auth.types.ts";
import type { ChangeEmailInput, ChangePasswordInput, ConfirmPasswordInput, DisableTwoFactorInput, EnableTwoFactorInput, ForgotPasswordInput, LoginInput, RefreshTokenInput, RegisterInput, ResetPasswordInput, VerifyEmailChangeInput, VerifyEmailInput, VerifyTwoFactorInput, } from "./auth.validation.ts";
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

        if (result.requires_2fa) {
            res.status(200).json({
                success: true,
                message: "Two-factor authentication required",
                data: {
                    requires_2fa: true,
                    challenge_token: result.challenge_token,
                },
            });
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

export const setupTwoFactorAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await setupTwoFactor(userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                secret: result.secret,
                otp_uri: result.otp_uri,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const enableTwoFactorAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: EnableTwoFactorInput = req.body;
        const result = await enableTwoFactor(userId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const verifyTwoFactorAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: VerifyTwoFactorInput = req.body;
        const result = await verifyTwoFactorLogin(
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
            message: "Two-factor authentication verified successfully",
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

export const disableTwoFactorAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: DisableTwoFactorInput = req.body;
        const result = await disableTwoFactor(userId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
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

export const getDevices = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getAuthDeviceList(userId);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                devices: result.devices,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const removeDevice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await revokeAuthDevice(userId, req.params.deviceId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const removeOtherDevices = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: RefreshTokenInput = req.body;
        const result = await revokeOtherAuthDevices(userId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { revoked_devices: result.revoked_devices },
        });
    } catch (error) {
        next(error);
    }
};

export const markDeviceTrusted = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await trustAuthDevice(userId, req.params.deviceId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const sendVerificationEmail = async ( req: Request, res: Response, next: NextFunction ): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await sendEmailVerification(userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { verification_token: result.verification_token },
        });
    } catch (error) {
        next(error);
    }
};

export const verifyEmail = async ( req: Request, res: Response, next: NextFunction ): Promise<void> => {
    try {
        const input: VerifyEmailInput = req.body;
        const result = await verifyUserEmail(input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const getVerificationStatus = async ( req: Request, res: Response, next: NextFunction ): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getEmailVerificationStatus(userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { status: result.status },
        });
    } catch (error) {
        next(error);
    }
};

export const changeEmail = async ( req: Request, res: Response, next: NextFunction ): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: ChangeEmailInput = req.body;
        const result = await requestEmailChange(userId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { change_token: result.change_token },
        });
    } catch (error) {
        next(error);
    }
};

export const verifyEmailChange = async ( req: Request, res: Response, next: NextFunction ): Promise<void> => {
    try {
        const input: VerifyEmailChangeInput = req.body;
        const result = await verifiedEmailChange(input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { email: result.email },
        });
    } catch (error) {
        next(error);
    }
};

export const getEmailChangeStatus = async ( req: Request, res: Response, next: NextFunction ): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await getEmailChangeStatusByUserId(userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { status: result.status },
        });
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