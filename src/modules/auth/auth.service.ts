
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import mongoose from "mongoose";
import User from "./auth.model.ts";
import AuthSession from "./auth-session.model.ts";
import type { AuthDeviceResponse, AuthSessionResponse, UserRole } from "./auth.types.ts";
import type { ChangeEmailInput, ChangePasswordInput, ConfirmPasswordInput, DisableTwoFactorInput, EnableTwoFactorInput, ForgotPasswordInput, LoginInput, RefreshTokenInput, RegisterInput, ResetPasswordInput, VerifyEmailChangeInput, VerifyEmailInput, VerifyTwoFactorInput } from "./auth.validation.ts";
import AuditLog from "../audit-logs/audit-logs.model.ts";
import { generateAccessToken, generateTotpSecret, generateTotpUri, verifyTotp } from "../../shared/utils/index.ts";
import { REFRESH_TOKEN_EXPIRES_IN_DAYS } from "../../shared/constants/index.ts";

const createUser = async (input: RegisterInput, role: UserRole) => {
    try {
        const { name, email, password } = input;

        if (await User.exists({ email })) {
            return {
                success: false as const,
                statusCode: 409,
                message: "An account with this email already exists",
            };
        }

        const user = await User.create({
            name,
            email,
            password: await bcrypt.hash(password, 12),
            role,
        });

        const userData = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role as UserRole,
            company_id: user.company_id?.toString() ?? null,
        };
        const accessToken = generateAccessToken({
            id: userData.id,
            role: userData.role,
            company_id: userData.company_id,
        });

        if (!accessToken) {
            return {
                success: false as const,
                statusCode: 500,
                message: "JWT_SECRET is not configured",
            };
        }

        return {
            success: true as const,
            user: userData,
            accessToken,
        };
    } catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
            return {
                success: false as const,
                statusCode: 409,
                message: "An account with this email already exists",
            };
        }

        throw error;
    }
};

export const registerUser = (input: RegisterInput) => createUser(input, "candidate");

export const createAdminUser = (input: RegisterInput) => createUser(input, "admin");

export const loginUser = async (input: LoginInput, ip_address: string, user_agent: string) => {
    const { email, password } = input;

    const user = await User.findOne({ email }).select("+password +two_factor_challenge_hash +two_factor_challenge_expires_at");

    if (!user) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Invalid email or password",
        };
    }

    if (!user.is_active) {
        return {
            success: false as const,
            statusCode: 403,
            message: "Your account is inactive",
        };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Invalid email or password",
        };
    }

    const userData = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role as UserRole,
        company_id: user.company_id?.toString() ?? null,
    };

    if (user.two_factor_enabled) {
        const challengeToken = randomBytes(32).toString("hex");
        user.two_factor_challenge_hash = createHash("sha256").update(challengeToken).digest("hex");
        user.two_factor_challenge_expires_at = new Date(Date.now() + 5 * 60 * 1000);
        await user.save();

        return {
            success: true as const,
            requires_2fa: true as const,
            challenge_token: challengeToken,
        };
    }

    const accessToken = generateAccessToken({
        id: userData.id,
        role: userData.role,
        company_id: userData.company_id,
    });

    if (!accessToken) {
        return {
            success: false as const,
            statusCode: 500,
            message: "JWT_SECRET is not configured",
        };
    }

    const refreshToken = randomBytes(32).toString("hex");
    const refreshTokenHash = createHash("sha256").update(refreshToken).digest("hex");
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000);

    await AuthSession.create({
        user_id: user._id,
        refresh_token_hash: refreshTokenHash,
        expires_at: expiresAt,
        revoked_at: null,
        ip_address,
        user_agent,
    });

    await AuditLog.create({
        actor_id: userData.id,
        action: "login",
        resource_type: "auth",
        resource_id: userData.id,
        ip_address,
        details: {
            email: userData.email,
            role: userData.role,
        },
    });

    return {
        success: true as const,
        requires_2fa: false as const,
        user: userData,
        accessToken,
        refreshToken,
    };
};

export const getCurrentUser = async (userId: string) => {
    const user = await User.findById(userId);

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    return {
        success: true as const,
        user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role as UserRole,
            company_id: user.company_id?.toString() ?? null,
        },
    };
};

export const changeUserPassword = async (user_id: string, input: ChangePasswordInput) => {
    const user = await User.findById(user_id).select("+password");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    const isCurrentPasswordValid = await bcrypt.compare(input.current_password, user.password);

    if (!isCurrentPasswordValid) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Current password is incorrect",
        };
    }

    const isSamePassword = await bcrypt.compare(input.new_password, user.password);

    if (isSamePassword) {
        return {
            success: false as const,
            statusCode: 400,
            message: "New password must be different from the current password",
        };
    }

    user.password = await bcrypt.hash(input.new_password, 12);
    await user.save();

    return {
        success: true as const,
        message: "Password changed successfully",
    };
};

export const createPasswordReset = async (input: ForgotPasswordInput) => {
    const user = await User.findOne({ email: input.email, is_active: true });

    if (!user) {
        return {
            success: true as const,
            message: "If an account exists for this email, a password reset token was generated",
        };
    }

    const resetToken = randomBytes(32).toString("hex");
    user.password_reset_token_hash = createHash("sha256").update(resetToken).digest("hex");
    user.password_reset_expires_at = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    return {
        success: true as const,
        message: "If an account exists for this email, a password reset token was generated",
        reset_token: resetToken,
    };
};

export const resetUserPassword = async (input: ResetPasswordInput) => {
    const resetTokenHash = createHash("sha256").update(input.reset_token).digest("hex");
    const user = await User.findOne({
        password_reset_token_hash: resetTokenHash,
        password_reset_expires_at: { $gt: new Date() },
    });

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Reset token is invalid or expired",
        };
    }

    user.password = await bcrypt.hash(input.new_password, 12);
    user.password_reset_token_hash = null;
    user.password_reset_expires_at = null;
    await user.save();

    return {
        success: true as const,
        message: "Password reset successfully",
    };
};

export const deactivateUserAccount = async (user_id: string, input: ConfirmPasswordInput) => {
    const user = await User.findById(user_id).select("+password");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    if (!await bcrypt.compare(input.password, user.password)) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Password is incorrect",
        };
    }

    user.is_active = false;
    await user.save();

    return {
        success: true as const,
        message: "Account deactivated successfully",
    };
};

export const deleteUserAccount = async (user_id: string, input: ConfirmPasswordInput) => {
    const user = await User.findById(user_id).select("+password");

    if (!user) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found",
        };
    }

    if (!await bcrypt.compare(input.password, user.password)) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Password is incorrect",
        };
    }

    await User.findByIdAndDelete(user_id);

    return {
        success: true as const,
        message: "Account deleted successfully",
    };
};

export const setupTwoFactor = async (user_id: string) => {
    const user = await User.findById(user_id).select("+two_factor_secret");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    if (user.two_factor_enabled) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Two-factor authentication is already enabled",
        };
    }

    const secret = generateTotpSecret();
    user.two_factor_secret = secret;
    await user.save();

    return {
        success: true as const,
        message: "Two-factor setup created successfully",
        secret,
        otp_uri: generateTotpUri(secret, user.email),
    };
};

export const enableTwoFactor = async (user_id: string, input: EnableTwoFactorInput) => {
    const user = await User.findById(user_id).select("+two_factor_secret");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    if (user.two_factor_enabled) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Two-factor authentication is already enabled",
        };
    }

    if (!user.two_factor_secret || !verifyTotp(user.two_factor_secret, input.otp)) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Two-factor setup is missing or OTP is invalid",
        };
    }

    user.two_factor_enabled = true;
    await user.save();

    return {
        success: true as const,
        message: "Two-factor authentication enabled successfully",
    };
};

export const verifyTwoFactorLogin = async (input: VerifyTwoFactorInput, ip_address: string, user_agent: string) => {
    const challengeHash = createHash("sha256").update(input.challenge_token).digest("hex");
    const user = await User.findOne({
        two_factor_challenge_hash: challengeHash,
        two_factor_challenge_expires_at: { $gt: new Date() },
        two_factor_enabled: true,
    }).select("+two_factor_secret");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Two-factor challenge is invalid or expired",
        };
    }

    if (!user.two_factor_secret || !verifyTotp(user.two_factor_secret, input.otp)) {
        return {
            success: false as const,
            statusCode: 401,
            message: "OTP is invalid",
        };
    }

    const userData = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role as UserRole,
        company_id: user.company_id?.toString() ?? null,
    };

    const accessToken = generateAccessToken({
        id: userData.id,
        role: userData.role,
        company_id: userData.company_id,
    });

    if (!accessToken) {
        return {
            success: false as const,
            statusCode: 500,
            message: "JWT_SECRET is not configured",
        };
    }

    const refreshToken = randomBytes(32).toString("hex");
    const refreshTokenHash = createHash("sha256").update(refreshToken).digest("hex");
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000);

    await AuthSession.create({
        user_id: user._id,
        refresh_token_hash: refreshTokenHash,
        expires_at: expiresAt,
        revoked_at: null,
        ip_address,
        user_agent,
    });

    user.two_factor_challenge_hash = null;
    user.two_factor_challenge_expires_at = null;
    await user.save();

    await AuditLog.create({
        actor_id: userData.id,
        action: "login",
        resource_type: "auth",
        resource_id: userData.id,
        ip_address,
        details: {
            email: userData.email,
            role: userData.role,
            two_factor: true,
        },
    });

    return {
        success: true as const,
        user: userData,
        accessToken,
        refreshToken,
    };
};

export const disableTwoFactor = async (user_id: string, input: DisableTwoFactorInput) => {
    const user = await User.findById(user_id).select("+password +two_factor_secret");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    if (!user.two_factor_enabled) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Two-factor authentication is not enabled",
        };
    }

    if (!await bcrypt.compare(input.password, user.password)) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Password is incorrect",
        };
    }

    if (!user.two_factor_secret || !verifyTotp(user.two_factor_secret, input.otp)) {
        return {
            success: false as const,
            statusCode: 401,
            message: "OTP is invalid",
        };
    }

    user.two_factor_enabled = false;
    user.two_factor_secret = null;
    user.two_factor_challenge_hash = null;
    user.two_factor_challenge_expires_at = null;
    await user.save();

    return {
        success: true as const,
        message: "Two-factor authentication disabled successfully",
    };
};

export const refreshAuthSession = async (input: RefreshTokenInput, ip_address: string, user_agent: string) => {
    const refreshTokenHash = createHash("sha256").update(input.refresh_token).digest("hex");
    const session = await AuthSession.findOne({
        refresh_token_hash: refreshTokenHash,
        revoked_at: null,
        expires_at: { $gt: new Date() },
    });

    if (!session) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Refresh token is invalid or expired",
        };
    }

    const user = await User.findById(session.user_id).select("name email role company_id is_active");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 401,
            message: "User not found or account is inactive",
        };
    }

    const userData = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role as UserRole,
        company_id: user.company_id?.toString() ?? null,
    };
    const accessToken = generateAccessToken({
        id: userData.id,
        role: userData.role,
        company_id: userData.company_id,
    });

    if (!accessToken) {
        return {
            success: false as const,
            statusCode: 500,
            message: "JWT_SECRET is not configured",
        };
    }

    const refreshToken = randomBytes(32).toString("hex");
    session.refresh_token_hash = createHash("sha256").update(refreshToken).digest("hex");
    session.expires_at = new Date(
        Date.now() + REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000
    );
    session.ip_address = ip_address;
    session.user_agent = user_agent;
    await session.save();

    return {
        success: true as const,
        user: userData,
        accessToken,
        refreshToken,
    };
};

export const logoutAuthSession = async (input: RefreshTokenInput) => {
    const refreshTokenHash = createHash("sha256").update(input.refresh_token).digest("hex");
    const session = await AuthSession.findOne({
        refresh_token_hash: refreshTokenHash,
        revoked_at: null,
        expires_at: { $gt: new Date() },
    });

    if (!session) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Refresh token is invalid or expired",
        };
    }

    session.revoked_at = new Date();
    await session.save();

    return {
        success: true as const,
        message: "Logged out successfully",
    };
};

export const getAuthSessionList = async (user_id: string) => {
    const sessions = await AuthSession.find({
        user_id,
        revoked_at: null,
        expires_at: { $gt: new Date() },
    }).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Sessions fetched successfully",
        sessions: sessions.map((session): AuthSessionResponse => ({
            id: session._id.toString(),
            ip_address: session.ip_address,
            user_agent: session.user_agent,
            expires_at: session.expires_at,
            revoked_at: session.revoked_at ?? null,
            created_at: session.createdAt,
        })),
        total: sessions.length,
    };
};

export const revokeAuthSession = async (user_id: string, session_id: string | string[] | undefined) => {
    if (typeof session_id !== "string" || !mongoose.isValidObjectId(session_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Session not found",
        };
    }

    const session = await AuthSession.findOneAndUpdate(
        {
            _id: session_id,
            user_id,
            revoked_at: null,
            expires_at: { $gt: new Date() },
        },
        { $set: { revoked_at: new Date() } },
        { new: true, runValidators: true }
    );

    if (!session) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Session not found",
        };
    }

    return {
        success: true as const,
        message: "Session revoked successfully",
    };
};

export const getAuthDeviceList = async (user_id: string) => {
    const sessions = await AuthSession.find({
        user_id,
        revoked_at: null,
        expires_at: { $gt: new Date() },
    }).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Devices fetched successfully",
        devices: sessions.map((session): AuthDeviceResponse => ({
            id: session._id.toString(),
            ip_address: session.ip_address,
            user_agent: session.user_agent,
            is_trusted: session.is_trusted ?? false,
            expires_at: session.expires_at,
            created_at: session.createdAt,
        })),
        total: sessions.length,
    };
};

export const revokeAuthDevice = async (user_id: string, device_id: string | string[] | undefined) => {
    if (typeof device_id !== "string" || !mongoose.isValidObjectId(device_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Device not found",
        };
    }

    const session = await AuthSession.findOneAndUpdate(
        {
            _id: device_id,
            user_id,
            revoked_at: null,
            expires_at: { $gt: new Date() },
        },
        { $set: { revoked_at: new Date() } },
        { new: true, runValidators: true }
    );

    if (!session) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Device not found",
        };
    }

    return {
        success: true as const,
        message: "Device revoked successfully",
    };
};

export const revokeOtherAuthDevices = async (user_id: string, input: RefreshTokenInput) => {
    const refreshTokenHash = createHash("sha256").update(input.refresh_token).digest("hex");
    const currentSession = await AuthSession.findOne({
        user_id,
        refresh_token_hash: refreshTokenHash,
        revoked_at: null,
        expires_at: { $gt: new Date() },
    });

    if (!currentSession) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Refresh token is invalid or expired",
        };
    }

    const result = await AuthSession.updateMany(
        {
            user_id,
            _id: { $ne: currentSession._id },
            revoked_at: null,
            expires_at: { $gt: new Date() },
        },
        { $set: { revoked_at: new Date() } }
    );

    return {
        success: true as const,
        message: "Other devices revoked successfully",
        revoked_devices: result.modifiedCount,
    };
};

export const trustAuthDevice = async (user_id: string, device_id: string | string[] | undefined) => {
    if (typeof device_id !== "string" || !mongoose.isValidObjectId(device_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Device not found",
        };
    }

    const session = await AuthSession.findOneAndUpdate(
        {
            _id: device_id,
            user_id,
            revoked_at: null,
            expires_at: { $gt: new Date() },
        },
        { $set: { is_trusted: true } },
        { new: true, runValidators: true }
    );

    if (!session) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Device not found",
        };
    }

    return {
        success: true as const,
        message: "Device trusted successfully",
    };
};

export const sendEmailVerification = async (user_id: string) => {
    const user = await User.findById(user_id).select("+email_verification_token_hash +email_verification_expires_at");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    if (user.email_verified) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Email is already verified",
        };
    }

    const verificationToken = randomBytes(32).toString("hex");
    user.email_verification_token_hash = createHash("sha256").update(verificationToken).digest("hex");
    user.email_verification_expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    return {
        success: true as const,
        message: "Email verification token generated successfully",
        verification_token: verificationToken,
    };
};

export const verifyUserEmail = async (input: VerifyEmailInput) => {
    const verificationTokenHash = createHash("sha256").update(input.verification_token).digest("hex");
    const user = await User.findOne({
        email_verification_token_hash: verificationTokenHash,
        email_verification_expires_at: { $gt: new Date() },
    });

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Verification token is invalid or expired",
        };
    }

    user.email_verified = true;
    user.email_verification_token_hash = null;
    user.email_verification_expires_at = null;
    await user.save();

    return {
        success: true as const,
        message: "Email verified successfully",
    };
};

export const getEmailVerificationStatus = async (user_id: string) => {
    const user = await User.findById(user_id).select("email email_verified");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    return {
        success: true as const,
        message: "Email verification status fetched successfully",
        status: {
            email: user.email,
            email_verified: user.email_verified,
        },
    };
};

export const requestEmailChange = async (user_id: string, input: ChangeEmailInput) => {
    const user = await User.findById(user_id).select("+password +pending_email +email_change_token_hash +email_change_expires_at");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    if (!await bcrypt.compare(input.password, user.password)) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Password is incorrect",
        };
    }

    if (input.new_email === user.email) {
        return {
            success: false as const,
            statusCode: 400,
            message: "New email must be different from the current email",
        };
    }

    if (await User.exists({ email: input.new_email })) {
        return {
            success: false as const,
            statusCode: 409,
            message: "An account with this email already exists",
        };
    }

    const changeToken = randomBytes(32).toString("hex");
    user.pending_email = input.new_email;
    user.email_change_token_hash = createHash("sha256").update(changeToken).digest("hex");
    user.email_change_expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    return {
        success: true as const,
        message: "Email change verification token generated successfully",
        change_token: changeToken,
    };
};

export const verifiedEmailChange = async (input: VerifyEmailChangeInput) => {
    const changeTokenHash = createHash("sha256").update(input.change_token).digest("hex");
    const user = await User.findOne({
        email_change_token_hash: changeTokenHash,
        email_change_expires_at: { $gt: new Date() },
    }).select("+pending_email");

    if (!user || !user.is_active || !user.pending_email) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Email change token is invalid or expired",
        };
    }

    if (await User.exists({ email: user.pending_email })) {
        return {
            success: false as const,
            statusCode: 409,
            message: "An account with this email already exists",
        };
    }

    user.email = user.pending_email;
    user.email_verified = true;
    user.pending_email = null;
    user.email_change_token_hash = null;
    user.email_change_expires_at = null;
    await user.save();

    return {
        success: true as const,
        message: "Email changed successfully",
        email: user.email,
    };
};

export const getEmailChangeStatusByUserId = async (user_id: string) => {
    const user = await User.findById(user_id).select("email +pending_email +email_change_expires_at");

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    return {
        success: true as const,
        message: "Email change status fetched successfully",
        status: {
            current_email: user.email,
            pending_email: user.pending_email ?? null,
            pending_email_expires_at: user.email_change_expires_at ?? null,
        },
    };
};
