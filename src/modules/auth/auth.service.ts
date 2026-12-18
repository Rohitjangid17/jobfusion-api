
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import User from "./auth.model.ts";
import type { UserRole } from "./auth.types.ts";
import type { ChangePasswordInput, ConfirmPasswordInput, ForgotPasswordInput, LoginInput, RegisterInput, ResetPasswordInput } from "./auth.validation.ts";
import AuditLog from "../audit-logs/audit-logs.model.ts";
import { generateAccessToken } from "../../shared/utils/index.ts";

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

export const loginUser = async (input: LoginInput, ip_address: string) => {
    const { email, password } = input;

    const user = await User.findOne({ email }).select("+password");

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
        user: userData,
        accessToken,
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
