
import type { Request, Response, NextFunction } from "express";
import { registerUser, loginUser } from "./auth.service.js";

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await registerUser(req.body);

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
        const result = await loginUser(req.body);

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
