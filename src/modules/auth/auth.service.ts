
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { HydratedDocument } from "mongoose";

import User from "./auth.model.ts";
import type { UserDocument } from "./auth.model.ts";

import {
    JWT_SECRET,
    JWT_EXPIRES_IN,
} from "../../shared/constants/index.ts";

import type {
    AuthenticatedUser,
    AccessTokenPayload,
    UserRole,
} from "./auth.types.ts";

import type {
    LoginInput,
    RegisterInput,
} from "./auth.validation.ts";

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

        const userData = getUserResponse(user);

        return {
            success: true as const,
            user: userData,
            accessToken: generateAccessToken({
                id: userData.id,
                role: userData.role,
                company_id: userData.company_id,
            }),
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

export const registerUser = (input: RegisterInput) =>
    createUser(input, "candidate");

export const createAdminUser = (input: RegisterInput) =>
    createUser(input, "admin");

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
        accessToken: generateAccessToken({
            id: userData.id,
            role: userData.role,
            company_id: userData.company_id,
        }),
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
