
import type { RequestHandler, Response } from "express";
import type { ZodError, ZodType } from "zod";

export const sendValidationError = (res: Response, error: ZodError): void => {
    res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
        })),
    });
};

const validateRequest = (schema: ZodType): RequestHandler => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            sendValidationError(res, result.error);
            return;
        }
        req.body = result.data;
        next();
    };
};

export default validateRequest;
