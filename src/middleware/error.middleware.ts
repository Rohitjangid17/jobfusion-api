
import type { ErrorRequestHandler } from "express";
import { NODE_ENV } from "../shared/constants/index.ts";

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) {
        next(error);
        return;
    }

    console.error("Request failed:", error);

    const isDuplicateKeyError = typeof error === "object" && error !== null && "code" in error && error.code === 11000;
    const requestedStatusCode = isDuplicateKeyError ? 409 : typeof error === "object" && error !== null && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : undefined;
    const statusCode = requestedStatusCode && requestedStatusCode >= 400 && requestedStatusCode < 600 ? requestedStatusCode : 500;
    const errorMessage = isDuplicateKeyError ? "An account with this email already exists" : error instanceof Error ? error.message : "Internal server error";
    res.status(statusCode).json({
        success: false,
        message: statusCode >= 500 ? "Internal server error" : errorMessage,
        ...(NODE_ENV === "development" && {
            error: errorMessage,
            ...(error instanceof Error && { stack: error.stack }),
        }),
    });
};
