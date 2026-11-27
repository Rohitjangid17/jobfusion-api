
import type { Request, Response, NextFunction } from "express";
import { NODE_ENV } from "../shared/constants/index.js";

export const errorHandler = (error: Error & { statusCode?: number }, req: Request, res: Response, next: NextFunction): void => {
    const statusCode = error.statusCode || 500;

    res.status(statusCode).json({
        success: false, message: statusCode === 500 ? "Internal server error" : error.message, ...(NODE_ENV === "development" && {
            error: error.message,
            stack: error.stack,
        }),
    });
};
