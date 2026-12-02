
import type { Request } from "express";
import type { USER_ROLES } from "../../shared/constants/index.ts";

export type UserRole = (typeof USER_ROLES)[number];

export interface AccessTokenPayload {
    id: string;
    role: UserRole;
    company_id: string | null;
}

export interface AuthenticatedUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    company_id: string | null;
}

export interface AuthenticatedRequest extends Request {
    user: AuthenticatedUser;
}
