
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import { JWT_SECRET } from "../shared/constants/index.js";
import type {
    AuthenticatedRequest,
    AccessTokenPayload
} from "../modules/auth/auth.types.js";

import User from "../modules/auth/auth.model.js";

const authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader?.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                message: "Authentication token is required"
            });
            return;
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
            return;
        }

        const decoded = jwt.verify(token, JWT_SECRET);

        if (
            typeof decoded === "string" ||
            typeof decoded.id !== "string"
        ) {
            res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
            return;
        }

        const payload = decoded as jwt.JwtPayload & AccessTokenPayload;

        const user = await User.findById(payload.id).select(
            "name email role company_id is_active"
        );

        if (!user || !user.is_active) {
            res.status(401).json({
                success: false,
                message: "User not found or account is inactive"
            });
            return;
        }

        (req as AuthenticatedRequest).user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            company_id: user.company_id?.toString() ?? null
        };

        next();

    } catch (error) {

        if (
            error instanceof jwt.TokenExpiredError ||
            error instanceof jwt.JsonWebTokenError
        ) {
            res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token"
            });
            return;
        }

        next(error);
    }
};

export default authenticate;
