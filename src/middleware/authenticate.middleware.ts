import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken"
import { JWT_SECRET } from "../shared/constants/index.ts";
import type { AuthenticatedRequest } from "../modules/auth/auth.types.ts";
import User from "../modules/auth/auth.model.ts";

const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!JWT_SECRET) {
            res.status(500).json({ success: false, message: "JWT_SECRET is not configured" });
            return;
        }

        const authHeader = req.get("authorization");

        const [scheme, token] = authHeader?.trim().split(/\s+/, 2) ?? [];
        if (scheme?.toLowerCase() !== "bearer" || !token) {
            res.status(401).json({ success: false, message: "Authentication token is required" });
            return;
        }

        const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });

        if (
            typeof decoded !== "object" ||
            decoded === null ||
            typeof decoded.id !== "string" ||
            !decoded.id
        ) {
            res.status(401).json({ success: false, message: "Invalid authentication token" });
            return;
        }

        const user = await User.findById(decoded.id).select("name email role company_id is_active");

        if (!user || !user.is_active) {
            res.status(401).json({ success: false, message: "User not found or account is inactive" });
            return;
        }

        (req as AuthenticatedRequest).user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            company_id: user.company_id?.toString() ?? null,
        };

        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
            res.status(401).json({ success: false, message: "Invalid or expired authentication token" });
            return;
        }

        next(error);
    }
};

export default authenticate;
