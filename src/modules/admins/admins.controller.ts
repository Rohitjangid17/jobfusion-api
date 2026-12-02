import type { Request, Response, NextFunction } from "express";
import { registerUser } from "../auth/auth.service.ts";
import type { CreateAdminInput } from "./admins.validation.ts";

export const createAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const input = req.body as CreateAdminInput;
        const result = await registerUser(
            {
                name: input.name,
                email: input.email,
                password: input.password,
                role: "admin",
            }
        );

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Admin created successfully",
            data: {
                admin: result.user,
            },
        });
    } catch (error) {
        next(error);
    }
};
