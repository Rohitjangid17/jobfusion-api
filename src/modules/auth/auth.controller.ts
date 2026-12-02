
import type { Request, Response, NextFunction } from "express";
import { registerUser, loginUser, getCurrentUser } from "./auth.service.ts";
import type { AuthenticatedRequest } from "./auth.types.ts";
import type { LoginInput, RegisterInput } from "./auth.validation.ts";

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: RegisterInput = req.body;
        const result = await registerUser(input);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Registration successful",
            data: {
                user: result.user,
                accessToken: result.accessToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const input: LoginInput = req.body;
        const result = await loginUser(input);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: result.user,
                accessToken: result.accessToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getMe = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authenticatedReq = req as AuthenticatedRequest;

        const result = await getCurrentUser(
            authenticatedReq.user.id
        );

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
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