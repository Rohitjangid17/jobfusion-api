
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { HydratedDocument } from "mongoose";

import User from "./auth.model.js";
import type { UserDocument } from "./auth.model.js";

import {
    JWT_SECRET,
    JWT_EXPIRES_IN,
} from "../../shared/constants/index.js";

import type {
    AuthenticatedUser,
    AccessTokenPayload,
    UserRole,
} from "./auth.types.js";

import type {
    LoginInput,
    RegisterInput,
} from "./auth.validation.js";

const getUserResponse = (
    user: HydratedDocument<UserDocument>
): AuthenticatedUser => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
    company_id: user.company_id?.toString() ?? null,
});

const generateAccessToken = (
    payload: AccessTokenPayload
): string => {
    if (!JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: (JWT_EXPIRES_IN || "1d") as NonNullable<jwt.SignOptions["expiresIn"]>,
    });
};

export const registerUser = async (
    input: RegisterInput,
    companyId: string | null = null
) => {
    try {
        const { name, email, password, role } = input;

        if (await User.exists({ email })) {
            return {
                success: false as const,
                statusCode: 409,
                message: "An account with this email already exists",
            };
        }

        if ((role === "candidate" || role === "super-admin") && companyId) {
            return {
                success: false as const,
                statusCode: 400,
                message: "Invalid company assignment",
            };
        }

        const user = await User.create({
            name,
            email,
            password: await bcrypt.hash(password, 12),
            role,
            company_id: companyId,
        });

        const userData = getUserResponse(user);

        return {
            success: true as const,
            user: userData,
            accessToken: generateAccessToken(userData),
        };
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === 11000
        ) {
            return {
                success: false as const,
                statusCode: 409,
                message: "An account with this email already exists",
            };
        }

        throw error;
    }
};

export const loginUser = async (input: LoginInput) => {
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

    const userData = getUserResponse(user);

    return {
        success: true as const,
        user: userData,
        accessToken: generateAccessToken(userData),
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
        user: getUserResponse(user),
    };
};
