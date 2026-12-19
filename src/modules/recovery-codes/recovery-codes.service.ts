import { createHash, randomBytes } from "crypto";
import mongoose from "mongoose";
import User from "../auth/auth.model.ts";
import AuthSession from "../auth/auth-session.model.ts";
import { generateAccessToken } from "../../shared/utils/index.ts";
import { REFRESH_TOKEN_EXPIRES_IN_DAYS } from "../../shared/constants/index.ts";
import RecoveryCode from "./recovery-codes.model.ts";
import type { UseRecoveryCodeInput } from "./recovery-codes.validation.ts";

const createRecoveryCode = (): string => {
    const value = randomBytes(6).toString("hex").toUpperCase();
    return `${value.slice(0, 4)}-${value.slice(4, 8)}-${value.slice(8, 12)}`;
};

export const generateRecoveryCodes = async (user_id: string) => {
    const user = await User.findById(user_id).select("two_factor_enabled");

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

    await RecoveryCode.deleteMany({ user_id, used_at: null });
    const codes = Array.from({ length: 10 }, createRecoveryCode);
    await RecoveryCode.insertMany(codes.map((code) => ({
        user_id,
        code_hash: createHash("sha256").update(code).digest("hex"),
        used_at: null,
    })));

    return {
        success: true as const,
        message: "Recovery codes generated successfully",
        recovery_codes: codes,
    };
};

export const useRecoveryCode = async (input: UseRecoveryCodeInput, ip_address: string, user_agent: string) => {
    const challengeHash = createHash("sha256").update(input.challenge_token).digest("hex");
    const user = await User.findOne({
        two_factor_challenge_hash: challengeHash,
        two_factor_challenge_expires_at: { $gt: new Date() },
        two_factor_enabled: true,
    });

    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Two-factor challenge is invalid or expired",
        };
    }

    const codeHash = createHash("sha256").update(input.recovery_code).digest("hex");
    const recoveryCode = await RecoveryCode.findOneAndUpdate(
        { user_id: user._id, code_hash: codeHash, used_at: null },
        { $set: { used_at: new Date() } },
        { new: true }
    );

    if (!recoveryCode) {
        return {
            success: false as const,
            statusCode: 401,
            message: "Recovery code is invalid or already used",
        };
    }

    const accessToken = generateAccessToken({
        id: user._id.toString(),
        role: user.role,
        company_id: user.company_id?.toString() ?? null,
    });

    if (!accessToken) {
        return {
            success: false as const,
            statusCode: 500,
            message: "JWT_SECRET is not configured",
        };
    }

    const refreshToken = randomBytes(32).toString("hex");
    await AuthSession.create({
        user_id: user._id,
        refresh_token_hash: createHash("sha256").update(refreshToken).digest("hex"),
        expires_at: new Date(Date.now() + REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000),
        revoked_at: null,
        ip_address,
        user_agent,
    });

    user.two_factor_challenge_hash = null;
    user.two_factor_challenge_expires_at = null;
    await user.save();

    return {
        success: true as const,
        accessToken,
        refreshToken,
    };
};

export const getRecoveryCodeStatus = async (user_id: string) => {
    const [total, used] = await Promise.all([
        RecoveryCode.countDocuments({ user_id }),
        RecoveryCode.countDocuments({ user_id, used_at: { $ne: null } }),
    ]);

    return {
        success: true as const,
        message: "Recovery code status fetched successfully",
        total,
        used,
        remaining: total - used,
    };
};

export const revokeRecoveryCodes = async (user_id: string) => {
    const result = await RecoveryCode.deleteMany({ user_id });

    return {
        success: true as const,
        message: "Recovery codes revoked successfully",
        revoked: result.deletedCount,
    };
};
