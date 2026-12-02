import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest, UserRole } from "../modules/auth/auth.types.ts";

const authorize = (...allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            const authenticatedReq = req as AuthenticatedRequest;

            if (!authenticatedReq.user) {
                res.status(401).json({ success: false, message: "Authentication required" });
                return;
            }

            if (!allowedRoles.includes(authenticatedReq.user.role)) {
                res.status(403).json({ success: false, message: "You are not authorized to access this resource" });
                return;
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

export default authorize;
