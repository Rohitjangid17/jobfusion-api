import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest, UserRole } from "../modules/auth/auth.types.js";

const authorize = (...allowedRoles: UserRole[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
        try {
            if (!req.user) {
                res.status(401).json({ success: false, message: "Authentication required" });
                return;
            }

            if (!allowedRoles.includes(req.user.role)) {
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
